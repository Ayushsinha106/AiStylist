from app.agents.vector_store import get_vector_store
from app.database.connection import get_db
from app.models.product import Product
from sqlalchemy import or_
import re
import json

INTENT_AND_STOP_WORDS = {
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "show", "me", "find", "get", "need",
    "want", "looking", "search", "some", "please", "can", "you", "give",
    "recommend", "recommends", "recommended", "suggest", "style", "styling",
    "outfit", "outfits", "wear", "clothing", "apparel", "item", "items",
    "product", "products", "piece", "pieces",
}

SYNONYM_MAP = {
    "tees": "tee",
    "tshirts": "tee",
    "tshirt": "tee",
    "t-shirt": "tee",
    "t-shirts": "tee",
    "shirts": "shirt",
    "jeans": "jean",
    "trousers": "pant",
    "pants": "pant",
    "sneakers": "shoe",
    "shoes": "shoe",
    "hoodies": "hoodie",
    "sweatshirts": "sweatshirt",
    "jackets": "jacket",
    "dresses": "dress",
}


def normalize_text(text: str) -> str:
    """Normalize hyphens and common apparel synonyms for consistent matching."""
    cleaned = re.sub(r"[-_/]+", " ", (text or "").lower())
    for src, dst in SYNONYM_MAP.items():
        clean_src = re.sub(r"[-_/]+", " ", src.lower()).strip()
        cleaned = re.sub(rf"\b{re.escape(clean_src)}\b", dst, cleaned)
    return cleaned


def extract_keywords(query: str):
    """Extract meaningful product keywords after removing intent/stop words."""
    normalized = normalize_text(query)
    words = re.findall(r"\b[a-z0-9]+\b", normalized)
    return [w for w in words if w not in INTENT_AND_STOP_WORDS and len(w) >= 2][:8]


def extract_price_constraint(query: str):
    """Extract price constraints from query."""
    query_lower = (query or "").lower()
    price_filter = {}

    under_patterns = [
        (r"under\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k", 1000),
        (r"below\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k", 1000),
        (r"under\s+(?:rs\.?\s*|₹\s*)?(\d+)", 1),
    ]
    for pattern, multiplier in under_patterns:
        match = re.search(pattern, query_lower)
        if match:
            price_filter["max"] = float(match.group(1)) * multiplier
            return price_filter

    above_patterns = [
        (r"above\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k", 1000),
        (r"over\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k", 1000),
    ]
    for pattern, multiplier in above_patterns:
        match = re.search(pattern, query_lower)
        if match:
            price_filter["min"] = float(match.group(1)) * multiplier
            return price_filter

    return None


def extract_size_preference(query: str):
    """Extract size preferences."""
    size_mapping = {
        "extra small": "XS", "small": "S", "medium": "M",
        "large": "L", "extra large": "XL",
        "xs": "XS", "s": "S", "m": "M", "l": "L", "xl": "XL",
    }
    sizes = []
    padded = f" {(query or '').lower()} "
    for size_name, size_code in size_mapping.items():
        if f" {size_name} " in padded and size_code not in sizes:
            sizes.append(size_code)
    return sizes if sizes else None


def apply_price_filter(products: list, price_filter: dict):
    """Filter products by price."""
    filtered = []
    for product in products:
        try:
            price = float(product.get("price", 0))
        except (TypeError, ValueError):
            price = 0.0

        if "max" in price_filter and price > price_filter["max"]:
            continue
        if "min" in price_filter and price < price_filter["min"]:
            continue

        filtered.append(product)
    return filtered


def apply_size_filter(products: list, size_filter: list):
    """Boost products with matching sizes."""
    for product in products:
        other_info = product.get("other_info", {})
        prod_sizes = other_info.get("sizes", [])
        if isinstance(prod_sizes, str):
            try:
                prod_sizes = json.loads(prod_sizes)
            except Exception:
                prod_sizes = []

        if any(size in prod_sizes for size in size_filter):
            current = product.get("final_score", 0.5)
            product["final_score"] = min(1.0, current + 0.15)
    return products


def apply_profile_scoring(products: list, context: dict, query: str):
    """Profile-aware scoring using normalized scores without discarding candidates."""
    gender = (context.get("gender") or "").lower()
    age = context.get("age")
    height = context.get("height")

    if age is not None:
        try:
            age = int(age)
        except (TypeError, ValueError):
            age = None
    if height is not None:
        try:
            height = float(height)
        except (TypeError, ValueError):
            height = None

    for product in products:
        base_score = float(product.get("vector_score", 0.5) or 0.5)
        keyword_bonus = float(product.get("keyword_ratio", 0.5)) * 0.25
        profile_bonus = 0.0

        name = normalize_text(product.get("name") or "")
        category = normalize_text(product.get("category") or "")
        desc = normalize_text(product.get("description") or "")
        other_info = product.get("other_info", {})

        prod_gender = (other_info.get("gender") or "").lower()
        if prod_gender in {"men", "man", "male", "boys", "boy"}:
            prod_gender = "male"
        elif prod_gender in {"women", "woman", "female", "girls", "girl", "ladies"}:
            prod_gender = "female"
        elif prod_gender in {"unisex", "universal"}:
            prod_gender = "unisex"

        if gender:
            if prod_gender == gender:
                profile_bonus += 0.20
            elif prod_gender == "unisex":
                profile_bonus += 0.12
            elif gender == "male" and any(kw in f"{name} {category}".split() for kw in {"men", "male", "boy"}):
                profile_bonus += 0.20
            elif gender == "female" and any(kw in f"{name} {category}".split() for kw in {"women", "female", "girl", "ladies"}):
                profile_bonus += 0.20
            else:
                profile_bonus += 0.05

        if age is not None:
            if age < 25 and any(kw in desc for kw in ("trendy", "casual", "modern", "street")):
                profile_bonus += 0.06
            elif age > 40 and any(kw in desc for kw in ("classic", "elegant", "professional")):
                profile_bonus += 0.06

        sizes = other_info.get("sizes", [])
        if isinstance(sizes, str):
            try:
                sizes = json.loads(sizes)
            except Exception:
                sizes = []

        if sizes and height is not None:
            if height < 160 and any(s in {"XS", "S"} for s in sizes):
                profile_bonus += 0.05
            elif 160 <= height <= 175 and "M" in sizes:
                profile_bonus += 0.05
            elif height > 175 and any(s in {"L", "XL"} for s in sizes):
                profile_bonus += 0.05

        product["final_score"] = min(1.0, base_score + keyword_bonus + profile_bonus)

    return products


def _score_without_profile(products: list):
    for p in products:
        vec = float(p.get("vector_score", 0.5) or 0.5)
        kw = float(p.get("keyword_ratio", 0.5))
        p["final_score"] = min(1.0, (vec * 0.7) + (kw * 0.3))
    return products


def search_products(query: str, customer_context: dict = None, top_k: int = 5):
    """
    Multi-stage product search with soft keyword scoring,
    synonym normalization, and a top-results fallback.
    """
    print(f"\n{'='*70}")
    print("🔍 INTELLIGENT SEARCH ENGINE v2.1")
    print(f"{'='*70}")
    print(f"📝 Query: '{query}'")

    if customer_context:
        print(
            f"👤 User: {customer_context.get('name', 'Guest')} | "
            f"Gender: {customer_context.get('gender', 'N/A')} | "
            f"Age: {customer_context.get('age', 'N/A')}"
        )

    products = []
    seen_ids = set()

    keywords = extract_keywords(query)
    price_filter = extract_price_constraint(query)
    size_filter = extract_size_preference(query)

    print("\n📊 EXTRACTED PARAMETERS:")
    print(f"   • Keywords: {keywords}")
    print(f"   • Price: {price_filter if price_filter else 'Any'}")
    print(f"   • Size: {size_filter if size_filter else 'Any'}")

    # === STAGE 1: VECTOR SEARCH ===
    print("\n🎯 STAGE 1: Semantic Vector Search")
    try:
        store = get_vector_store()
        vector_results = store.similarity_search_with_relevance_scores(query, k=top_k * 10)
        print(f"   ✓ Retrieved {len(vector_results)} candidates")

        for doc, score in vector_results:
            product_id = doc.metadata.get("product_id")
            if product_id and product_id not in seen_ids:
                seen_ids.add(product_id)

                other_info = doc.metadata.get("other_info", {})
                if isinstance(other_info, str):
                    try:
                        other_info = json.loads(other_info)
                    except Exception:
                        other_info = {}

                products.append({
                    "product_id": product_id,
                    "name": doc.metadata.get("name"),
                    "price": doc.metadata.get("price"),
                    "category": doc.metadata.get("category"),
                    "description": doc.page_content,
                    "vector_score": float(score if score is not None else 0.0),
                    "quantity": doc.metadata.get("quantity", 0),
                    "other_info": other_info,
                    "broad_fallback": False,
                })
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return []

    if not products:
        print("   ⚠️  No products found in vector store")
        return []

    # === STAGE 2: SOFT KEYWORD SCORING ===
    print("\n🔎 STAGE 2: Soft Keyword Relevance Scoring")
    if not keywords:
        # Broad/stylist query with no specific attribute keywords: neutral ratio
        for product in products:
            product["keyword_matches"] = 0
            product["keyword_ratio"] = 0.5
        candidates = list(products)
        print("   ✓ Broad query detected; keeping all candidates with neutral keyword_ratio=0.5")
    else:
        for product in products:
            norm_text = normalize_text(
                f"{product.get('name') or ''} {product.get('category') or ''} {product.get('description') or ''}"
            )
            matches = sum(1 for kw in keywords if re.search(rf"\b{re.escape(kw)}\b", norm_text))
            product["keyword_matches"] = matches
            product["keyword_ratio"] = matches / len(keywords)

        # Soft filter: prefer items with >= 0.4 keyword match OR strong semantic similarity
        candidates = [
            p for p in products
            if p["keyword_ratio"] >= 0.4 or p["vector_score"] >= 0.55
        ]

        # Top-results fallback if soft filter is too strict for phrasing/synonyms
        if not candidates:
            print("   ⚠️  Soft filter had 0 matches; falling back to top vector results")
            candidates = sorted(products, key=lambda x: x["vector_score"], reverse=True)[:max(top_k, 3)]
            for p in candidates:
                p["broad_fallback"] = True
        else:
            print(f"   ✓ Retained {len(candidates)}/{len(products)} candidates")

    # === STAGE 3: PROFILE SCORING ===
    print("\n👤 STAGE 3: Profile-Aware Personalization")
    if customer_context:
        candidates = apply_profile_scoring(candidates, customer_context, query)
        print("   ✓ Applied profile scoring")
    else:
        candidates = _score_without_profile(candidates)
        print("   ⏭️  Skipped (no user profile)")

    # === STAGE 4: PRICE FILTER ===
    if price_filter:
        print("\n💰 STAGE 4: Price Filtering")
        before = len(candidates)
        price_matched = apply_price_filter(candidates, price_filter)
        print(f"   ✓ Filtered: {before} → {len(price_matched)} products")
        if price_matched:
            candidates = price_matched
        else:
            # Fallback to top vector items within price constraint across all retrieved products
            all_price_matched = apply_price_filter(
                _score_without_profile(list(products)),
                price_filter,
            )
            if all_price_matched:
                for p in all_price_matched:
                    p["broad_fallback"] = True
                candidates = all_price_matched
                print("   ⚠️  Used broader price-matched fallback candidates")

    # === STAGE 5: SIZE BOOST ===
    if size_filter:
        print("\n📏 STAGE 5: Size Preference")
        candidates = apply_size_filter(candidates, size_filter)
        print("   ✓ Applied size boost")

    # === STAGE 6: FINAL RANKING & TOP-K GUARANTEE ===
    print("\n🏆 STAGE 6: Final Quality Ranking")
    candidates.sort(key=lambda x: x.get("final_score", 0.0), reverse=True)

    # Prefer items >= 0.45, but always return up to top_k items if available
    results = [p for p in candidates if p.get("final_score", 0.0) >= 0.45][:top_k]
    if not results:
        for p in candidates[:top_k]:
            p["broad_fallback"] = True
        results = candidates[:top_k]

    print(f"\n✅ FINAL RESULTS: {len(results)} products")
    for i, p in enumerate(results, 1):
        print(
            f"   {i}. {str(p.get('name') or '')[:55]} | "
            f"Score: {p.get('final_score', 0.0):.3f} | "
            f"Matches: {p.get('keyword_matches', 0)}/{len(keywords)} | "
            f"Fallback: {p.get('broad_fallback', False)}"
        )

    print(f"\n{'='*70}")
    print("✨ SEARCH COMPLETED SUCCESSFULLY")
    print(f"{'='*70}\n")

    return results