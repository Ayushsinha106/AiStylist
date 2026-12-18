import json
import re
from langgraph.graph import StateGraph, END, START
from langchain_core.messages import HumanMessage
from app.agents.llm_config import get_llm
from app.agents.graph.tools import search_products
from app.schemas.agent_schemas import AgentState

llm = get_llm()

SIZE_MAP = {
    "extra small": "XS", "xs": "XS",
    "small": "S", "s": "S",
    "medium": "M", "m": "M",
    "large": "L", "l": "L",
    "extra large": "XL", "xl": "XL",
    "xxl": "XXL",
}

CATEGORY_WORDS = [
    "shoes", "shirt", "shirts", "jeans", "pants", "trousers", "dress", "dresses",
    "jacket", "coat", "top", "skirt", "shorts", "sweater", "hoodie", "blazer",
    "suit", "bag", "bags", "hat", "scarf", "watch", "watches", "sneakers",
    "boots", "sandals", "heels", "t-shirt", "tshirts", "tshirt", "tee", "tees",
    "polo", "kurti", "saree", "kurta", "wallet", "belt", "sunglasses",
    "earrings", "necklace", "bracelet", "ring", "backpack",
]

COLOR_WORDS = [
    "red", "blue", "green", "black", "white", "yellow", "orange", "pink",
    "purple", "brown", "gray", "grey", "navy", "maroon", "beige", "cream",
    "golden", "silver", "olive", "charcoal", "tan", "ivory", "mint", "teal",
]


def rewrite_query_with_llm(query: str, chat_history: list, active_filters: dict, customer_context: dict = None) -> dict:
    """Use the LLM to turn follow-ups like 'are there any for men' into a clean search query + filters."""
    recent = "\n".join(
        f"{m.get('role', 'user')}: {m.get('content', '')}"
        for m in (chat_history or [])[-6:]
    )
    user_gender = (customer_context or {}).get("gender", "unknown")

    prompt = f"""You are a query rewriter for a fashion e-commerce search engine.
Given the conversation history, active filters, and the latest user message, return ONLY valid JSON with these keys:
- "search_query": a clean, self-contained product search query (e.g., "men party wear shirt blazer"). Keep the previous occasion/category if this is a follow-up!
- "mode": "refine_previous" ONLY if the user is narrowing down the exact items just shown (e.g., "under 1500", "only black ones"). Otherwise "new_search" (e.g., switching gender, occasion, or category).
- "gender": "male", "female", "unisex", or null
- "max_price": number or null
- "min_price": number or null
- "sizes": list of sizes like ["M", "L"] or []
- "colors": list of colors or []

Default user profile gender: {user_gender}
Active filters: {json.dumps(active_filters or {})}
Recent chat history:
{recent}

Latest user message: "{query}"

JSON only, no markdown fences:"""

    try:
        raw = llm.invoke([HumanMessage(content=prompt)]).content.strip()
        raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
        return json.loads(raw)
    except Exception as e:
        print(f"⚠️ Query rewriter fallback ({e})")
        return {
            "search_query": query,
            "mode": "new_search",
            "gender": None,
            "max_price": None,
            "min_price": None,
            "sizes": [],
            "colors": [],
        }

def parse_constraints(text: str) -> dict:
    q = (text or "").lower()
    constraints = {}

    # Max price: under / below / less than
    max_match = re.search(
        r"(?:under|below|less than|max(?:imum)?)\s+(?:rs\.?\s*|inr\s*|₹\s*)?(\d+(?:\.\d+)?)\s*(k)?",
        q,
    )
    if max_match:
        val = float(max_match.group(1))
        constraints["max_price"] = val * 1000 if max_match.group(2) else val

    # Min price: above / over / more than
    min_match = re.search(
        r"(?:above|over|more than|min(?:imum)?)\s+(?:rs\.?\s*|inr\s*|₹\s*)?(\d+(?:\.\d+)?)\s*(k)?",
        q,
    )
    if min_match:
        val = float(min_match.group(1))
        constraints["min_price"] = val * 1000 if min_match.group(2) else val

    # Sizes
    padded = f" {q} "
    sizes = []
    for label, code in SIZE_MAP.items():
        if f" {label} " in padded and code not in sizes:
            sizes.append(code)
    if sizes:
        constraints["sizes"] = sizes

    # Colors
    colors = [c for c in COLOR_WORDS if re.search(rf"\b{re.escape(c)}\b", q)]
    if colors:
        constraints["colors"] = colors

    # Category
    for cat in CATEGORY_WORDS:
        if re.search(rf"\b{re.escape(cat)}\b", q):
            constraints["category"] = cat
            break

    return constraints


def _product_sizes(product: dict) -> list:
    other_info = product.get("other_info") or {}
    if isinstance(other_info, str):
        try:
            other_info = json.loads(other_info)
        except Exception:
            other_info = {}
    sizes = other_info.get("sizes") or []
    if isinstance(sizes, str):
        try:
            sizes = json.loads(sizes)
        except Exception:
            sizes = [s.strip().upper() for s in sizes.split(",") if s.strip()]
    return [str(s).upper() for s in sizes]


def _matches_constraints(product: dict, filters: dict) -> bool:
    if not filters:
        return True

    price = product.get("price")
    if "max_price" in filters:
        if price is None or float(price) > float(filters["max_price"]):
            return False
    if "min_price" in filters:
        if price is None or float(price) < float(filters["min_price"]):
            return False

    if filters.get("sizes"):
        prod_sizes = _product_sizes(product)
        # If size metadata exists on the product, require overlap; if missing, don't silently drop
        if prod_sizes and not any(s in prod_sizes for s in filters["sizes"]):
            return False

    if filters.get("colors"):
        haystack = " ".join([
            str(product.get("name") or ""),
            str(product.get("category") or ""),
            str(product.get("description") or ""),
        ]).lower()
        if not any(re.search(rf"\b{re.escape(c)}\b", haystack) for c in filters["colors"]):
            return False

    return True


def _sort_deterministic(products: list) -> list:
    return sorted(
        products,
        key=lambda p: (
            -float(p.get("final_score", p.get("vector_score", 0.0)) or 0.0),
            str(p.get("product_id", "")),
        ),
    )


def enhance_query_with_context(query: str, chat_history: list, active_filters: dict) -> str:
    parsed = parse_constraints(query)
    has_new_category = "category" in parsed
    is_refinement = bool(
        (parsed.get("max_price") is not None or parsed.get("min_price") is not None
         or parsed.get("sizes") or parsed.get("colors"))
        and not has_new_category
    )

    if not is_refinement:
        return query

    category = active_filters.get("category")
    if not category and chat_history:
        for msg in reversed(chat_history[-6:]):
            if msg.get("role") == "user":
                prev_parsed = parse_constraints(msg.get("content", ""))
                if prev_parsed.get("category"):
                    category = prev_parsed["category"]
                    break

    parts = [category] if category else []
    if active_filters.get("colors"):
        parts.extend(active_filters["colors"])
    if active_filters.get("sizes"):
        parts.append("size " + " ".join(active_filters["sizes"]))
    if active_filters.get("max_price") is not None:
        parts.append(f"under {int(active_filters['max_price'])}")
    if active_filters.get("min_price") is not None:
        parts.append(f"above {int(active_filters['min_price'])}")

    enhanced = " ".join(parts).strip()
    return enhanced or query


def get_query(state: AgentState):
    return {"query": state.query}


def _product_gender(product: dict) -> str:
    """Normalize a product's gender from other_info or fallback text hints."""
    other_info = product.get("other_info") or {}
    if isinstance(other_info, str):
        try:
            other_info = json.loads(other_info)
        except Exception:
            other_info = {}

    raw_gender = str(other_info.get("gender") or "").strip().lower()
    if raw_gender in {"male", "men", "man", "boys", "boy"}:
        return "male"
    if raw_gender in {"female", "women", "woman", "girls", "girl", "ladies"}:
        return "female"
    if raw_gender in {"unisex", "universal"}:
        return "unisex"

    # Fallback check on name/category when other_info.gender isn't set
    text = f" {product.get('name') or ''} {product.get('category') or ''} ".lower()
    if any(kw in text for kw in (" men's ", " mens ", " men ", " male ")):
        return "male"
    if any(kw in text for kw in (" women's ", " womens ", " women ", " female ", " ladies ")):
        return "female"
    return "unknown"


def _matches_constraints(product: dict, filters: dict) -> bool:
    if not filters:
        return True

    # Gender filter (allows matching gender or unisex; excludes explicit opposite gender)
    target_gender = (filters.get("gender") or "").strip().lower()
    if target_gender in {"male", "female"}:
        prod_gender = _product_gender(product)
        if prod_gender not in {target_gender, "unisex", "unknown"}:
            return False

    # Price filters
    price = product.get("price")
    if filters.get("max_price") is not None:
        if price is None or float(price) > float(filters["max_price"]):
            return False
    if filters.get("min_price") is not None:
        if price is None or float(price) < float(filters["min_price"]):
            return False

    # Size filter
    if filters.get("sizes"):
        prod_sizes = _product_sizes(product)
        target_sizes = [str(s).upper() for s in filters["sizes"]]
        if prod_sizes and not any(s in prod_sizes for s in target_sizes):
            return False

    # Color filter
    if filters.get("colors"):
        haystack = " ".join([
            str(product.get("name") or ""),
            str(product.get("category") or ""),
            str(product.get("description") or ""),
        ]).lower()
        if not any(re.search(rf"\b{re.escape(str(c).lower())}\b", haystack) for c in filters["colors"]):
            return False

    return True


def fetch_products(state: AgentState):
    query = state.query
    customer_context = state.customer_context or {}
    chat_history = state.chat_history or []
    prev_products = list(state.last_products or [])
    prev_filters = dict(state.active_filters or {})

    # 1. Let the LLM rewrite follow-ups like "are there any for men" -> "men party wear"
    rewritten = rewrite_query_with_llm(
        query=query,
        chat_history=chat_history,
        active_filters=prev_filters,
        customer_context=customer_context,
    )

    search_query = (rewritten.get("search_query") or query).strip()
    mode = rewritten.get("mode", "new_search")

    # Build clean active filters from LLM output (preserving previous ones when refining)
    merged_filters = dict(prev_filters) if mode == "refine_previous" else {}
    for key in ("gender", "max_price", "min_price", "sizes", "colors"):
        val = rewritten.get(key)
        if val not in (None, "", []):
            merged_filters[key] = val

    print(f"\n🧠 LLM REWRITE:")
    print(f"   Original: '{query}'")
    print(f"   Mode: {mode} | Rewritten Query: '{search_query}'")
    print(f"   Active Filters: {merged_filters}")

    # 2. If user is narrowing down previously shown items, filter last_products first
    if mode == "refine_previous" and prev_products:
        refined = [p for p in prev_products if _matches_constraints(p, merged_filters)]
        if refined:
            refined = _sort_deterministic(refined)
            return {
                "products": refined,
                "last_products": refined,
                "active_filters": merged_filters,
            }

    # 3. Run semantic search with the rewritten standalone query
    searched = search_products(search_query, customer_context)

    # 4. Apply exact Python filtering for gender, price, size, and color
    filtered = [p for p in searched if _matches_constraints(p, merged_filters)]

    # If strict gender/price/size filtering returns items, use them; otherwise keep safe fallback
    final_list = _sort_deterministic(filtered if filtered else searched)

    return {
        "products": final_list,
        "last_products": final_list,
        "active_filters": merged_filters,
    }

def generate_response(state: AgentState):
    query = state.query
    products = state.products or []
    filters = state.active_filters or {}

    if llm is None:
        return {"response": "AI features are currently disabled. Please configure GROQ_API_KEY."}

    if not products:
        answer = llm.invoke([
            HumanMessage(
                content=(
                    f"User request: {query}\nActive filters: {filters}\n"
                    "No products matched. Acknowledge the request briefly, note the price/size "
                    "constraint if present, and ask one helpful follow-up question."
                )
            )
        ])
        return {"response": answer.content}

    product_ids = [str(p["product_id"]) for p in products if p.get("product_id") is not None]
    product_ids_text = ", ".join(product_ids)

    lines = []
    for i, p in enumerate(products, 1):
        other = p.get("other_info") or {}
        if isinstance(other, str):
            try:
                other = json.loads(other)
            except Exception:
                other = {}
        material = other.get("material") or "Not specified"
        lines.append(
            f"{i}. [ID:{p.get('product_id')}] {p.get('name')} — ₹{p.get('price')} "
            f"| Category: {p.get('category')} | Material: {material} | "
            f"{str(p.get('description') or '')[:120]}"
        )

    prompt = (
        f"User request: {query}\n"
        f"Applied filters: {filters}\n"
        f"Matching products ({len(products)} total):\n" + "\n".join(lines) + "\n\n"
        "You are a warm, knowledgeable AI fashion stylist talking directly to the customer.\n"
        "Output format rules (STRICT):\n"
        "- Do NOT output any Markdown table or raw ID column.\n"
        "- Start with 1 friendly sentence acknowledging their request (and any price/size/color filter applied).\n"
        "- Present ALL listed products as a short, natural bulleted list—one line per item with its name, price in ₹, material (only if given above), and a quick styling note on why it works for them.\n"
        "- Never invent brands, specs, or materials not listed above.\n"
        "- End with 1 short, natural follow-up question offering to narrow down by occasion, fit, color, or budget.\n"
        f"- After that, on the very last line, write exactly: Product IDs: {product_ids_text}"
    )

    answer = llm.invoke([HumanMessage(content=prompt)])
    response_text = answer.content
    if product_ids_text and "Product IDs:" not in response_text:
        response_text = response_text.strip() + f"\n\nProduct IDs: {product_ids_text}"

    return {"response": response_text}


def build_conversation_graph():
    graph = StateGraph(AgentState)
    graph.add_node("get_query", get_query)
    graph.add_node("fetch_products", fetch_products)
    graph.add_node("generate_response", generate_response)

    graph.add_edge(START, "get_query")
    graph.add_edge("get_query", "fetch_products")
    graph.add_edge("fetch_products", "generate_response")
    graph.add_edge("generate_response", END)
    return graph.compile()