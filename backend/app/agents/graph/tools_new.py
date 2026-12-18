from app.agents.vector_store import get_vector_store
from app.database.connection import get_db
from app.models.product import Product
from sqlalchemy import or_
import re
import json

def search_products(query: str, customer_context: dict = None, top_k: int = 5):
    """
    🤖 ADVANCED INTELLIGENT PRODUCT SEARCH ENGINE
    
    Multi-stage search with strict relevance validation:
    1. Semantic vector search (understanding intent)
    2. Keyword validation (ensuring relevance)
    3. Profile-aware scoring (personalization)
    4. Price/size filtering (constraints)
    5. Quality ranking (multi-factor scoring)
    """
    print(f"\n{'='*70}")
    print(f"🔍 INTELLIGENT SEARCH ENGINE v2.0")
    print(f"{'='*70}")
    print(f"📝 Query: '{query}'")
    
    if customer_context:
        print(f"👤 User: {customer_context.get('name', 'Guest')} | Gender: {customer_context.get('gender', 'N/A')} | Age: {customer_context.get('age', 'N/A')}")
    
    # Initialize
    products = []
    seen_ids = set()
    
    # Parse query parameters
    keywords = extract_keywords(query.lower())
    price_filter = extract_price_constraint(query)
    size_filter = extract_size_preference(query)
    
    print(f"\n📊 EXTRACTED PARAMETERS:")
    print(f"   • Keywords: {keywords}")
    print(f"   • Price: {price_filter if price_filter else 'Any'}")
    print(f"   • Size: {size_filter if size_filter else 'Any'}")
    
    # === STAGE 1: VECTOR SEARCH ===
    print(f"\n🎯 STAGE 1: Semantic Vector Search")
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
                    except:
                        other_info = {}
                
                products.append({
                    "product_id": product_id,
                    "name": doc.metadata.get("name"),
                    "price": doc.metadata.get("price"),
                    "category": doc.metadata.get("category"),
                    "description": doc.page_content,
                    "vector_score": score,
                    "quantity": doc.metadata.get("quantity", 0),
                    "other_info": other_info
                })
                
    except Exception as e:
        print(f"   ✗ Error: {e}")
        return []
    
    if not products:
        print(f"   ⚠️  No products found")
        return []
    
    # === STAGE 2: KEYWORD VALIDATION ===
    print(f"\n🔎 STAGE 2: Keyword Relevance Validation")
    validated = []
    
    for product in products:
        text = f"{product['name']} {product['category']} {product['description']}".lower()
        
        # Count keyword matches
        matches = sum(1 for kw in keywords if kw in text)
        match_ratio = matches / len(keywords) if keywords else 1.0
        
        product["keyword_matches"] = matches
        product["keyword_ratio"] = match_ratio
        
        # Strict filter: at least 40% keywords must match
        if match_ratio >= 0.4 or not keywords:
            validated.append(product)
    
    print(f"   ✓ Validated: {len(validated)}/{len(products)} products (40% keyword threshold)")
    
    if not validated:
        print(f"   ⚠️  No products matched keywords: {keywords}")
        return []
    
    # === STAGE 3: PROFILE SCORING ===
    print(f"\n👤 STAGE 3: Profile-Aware Personalization")
    if customer_context:
        validated = apply_profile_scoring(validated, customer_context, query)
        print(f"   ✓ Applied profile scoring")
    else:
        # Without profile, combine vector and keyword scores
        for p in validated:
            p["final_score"] = (p["vector_score"] * 0.6) + (p["keyword_ratio"] * 0.4)
        print(f"   ⏭️  Skipped (no user profile)")
    
    # === STAGE 4: PRICE FILTER ===
    if price_filter:
        print(f"\n💰 STAGE 4: Price Filtering")
        before = len(validated)
        validated = apply_price_filter(validated, price_filter)
        print(f"   ✓ Filtered: {before} → {len(validated)} products")
    
    # === STAGE 5: SIZE FILTER ===
    if size_filter:
        print(f"\n📏 STAGE 5: Size Preference")
        validated = apply_size_filter(validated, size_filter)
        print(f"   ✓ Applied size boost")
    
    # === STAGE 6: FINAL RANKING ===
    print(f"\n🏆 STAGE 6: Final Quality Ranking")
    validated.sort(key=lambda x: x.get("final_score", 0), reverse=True)
    
    # Select top products (minimum threshold: 0.50)
    results = []
    for p in validated:
        score = p.get("final_score", 0)
        if score >= 0.50 or len(results) < 2:  # Always return at least 2
            results.append(p)
            if len(results) >= top_k:
                break
    
    # Display results
    print(f"\n✅ FINAL RESULTS: {len(results)} products")
    for i, p in enumerate(results, 1):
        score = p.get("final_score", 0)
        print(f"   {i}. {p['name'][:55]}")
        print(f"      Score: {score:.3f} | Matches: {p['keyword_matches']}/{len(keywords)} keywords")
    
    print(f"\n{'='*70}")
    print(f"✨ SEARCH COMPLETED SUCCESSFULLY")
    print(f"{'='*70}\n")
    
    return results


def apply_profile_scoring(products: list, context: dict, query: str):
    """Advanced profile-aware scoring with multiple factors"""
    gender = context.get("gender", "").lower()
    age = context.get("age")
    height = context.get("height")
    
    # Convert to numbers
    if age:
        try:
            age = int(age)
        except:
            age = None
    if height:
        try:
            height = float(height)
        except:
            height = None
    
    for product in products:
        base_score = product.get("vector_score", 0.5)
        keyword_bonus = product.get("keyword_ratio", 0) * 0.3
        profile_bonus = 0.0
        
        name = product.get("name", "").lower()
        category = product.get("category", "").lower()
        desc = product.get("description", "").lower()
        other_info = product.get("other_info", {})
        
        # === GENDER MATCHING ===
        prod_gender = other_info.get("gender", "").lower()
        
        # Normalize
        if prod_gender in ["men", "man", "male", "boys", "boy"]:
            prod_gender = "male"
        elif prod_gender in ["women", "woman", "female", "girls", "girl", "ladies"]:
            prod_gender = "female"
        elif prod_gender in ["unisex", "universal"]:
            prod_gender = "unisex"
        
        # Score based on gender match
        if prod_gender == gender:
            profile_bonus += 0.25
        elif prod_gender == "unisex":
            profile_bonus += 0.15
        else:
            # Check text for gender keywords
            if gender == "male" and any(kw in f"{name} {category}" for kw in ["men", "male", "boy"]):
                profile_bonus += 0.25
            elif gender == "female" and any(kw in f"{name} {category}" for kw in ["women", "female", "girl", "ladies"]):
                profile_bonus += 0.25
            else:
                profile_bonus += 0.05  # Neutral items
        
        # === AGE APPROPRIATENESS ===
        if age:
            if age < 25 and any(kw in desc for kw in ["trendy", "casual", "modern", "street"]):
                profile_bonus += 0.08
            elif age > 40 and any(kw in desc for kw in ["classic", "elegant", "professional"]):
                profile_bonus += 0.08
        
        # === SIZE COMPATIBILITY ===
        sizes = other_info.get("sizes", [])
        if isinstance(sizes, str):
            try:
                sizes = json.loads(sizes)
            except:
                sizes = []
        
        if sizes and height:
            if height < 160 and any(s in ["XS", "S"] for s in sizes):
                profile_bonus += 0.05
            elif 160 <= height <= 175 and any(s in ["M"] for s in sizes):
                profile_bonus += 0.05
            elif height > 175 and any(s in ["L", "XL"] for s in sizes):
                profile_bonus += 0.05
        
        # Calculate final score
        product["final_score"] = min(1.0, base_score + keyword_bonus + profile_bonus)
    
    return products


def extract_keywords(query: str):
    """Extract meaningful product keywords"""
    stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
        'of', 'with', 'by', 'from', 'show', 'me', 'find', 'get', 'need', 
        'want', 'looking', 'search', 'some', 'please', 'can', 'you', 'give'
    }
    
    words = re.findall(r'\b\w+\b', query.lower())
    return [w for w in words if w not in stop_words and len(w) > 2][:8]


def extract_price_constraint(query: str):
    """Extract price constraints from query"""
    query_lower = query.lower()
    price_filter = {}
    
    # Under/below patterns
    under_patterns = [
        (r'under\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k', 1000),
        (r'below\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k', 1000),
        (r'under\s+(?:rs\.?\s*|₹\s*)?(\d+)', 1),
    ]
    
    for pattern, multiplier in under_patterns:
        match = re.search(pattern, query_lower)
        if match:
            price_filter['max'] = float(match.group(1)) * multiplier
            return price_filter
    
    # Above/over patterns
    above_patterns = [
        (r'above\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k', 1000),
        (r'over\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k', 1000),
    ]
    
    for pattern, multiplier in above_patterns:
        match = re.search(pattern, query_lower)
        if match:
            price_filter['min'] = float(match.group(1)) * multiplier
            return price_filter
    
    return None


def extract_size_preference(query: str):
    """Extract size preferences"""
    size_mapping = {
        'extra small': 'XS', 'small': 'S', 'medium': 'M',
        'large': 'L', 'extra large': 'XL',
        'xs': 'XS', 's': 'S', 'm': 'M', 'l': 'L', 'xl': 'XL'
    }
    
    sizes = []
    for size_name, size_code in size_mapping.items():
        if f' {size_name} ' in f' {query.lower()} ':
            if size_code not in sizes:
                sizes.append(size_code)
    
    return sizes if sizes else None


def apply_price_filter(products: list, price_filter: dict):
    """Filter products by price"""
    filtered = []
    for product in products:
        try:
            price = float(product.get('price', 0))
        except:
            price = 0
        
        if 'max' in price_filter and price > price_filter['max']:
            continue
        if 'min' in price_filter and price < price_filter['min']:
            continue
        
        filtered.append(product)
    
    return filtered


def apply_size_filter(products: list, size_filter: list):
    """Boost products with matching sizes"""
    for product in products:
        other_info = product.get("other_info", {})
        prod_sizes = other_info.get("sizes", [])
        
        if isinstance(prod_sizes, str):
            try:
                prod_sizes = json.loads(prod_sizes)
            except:
                prod_sizes = []
        
        # Boost if size matches
        if any(size in prod_sizes for size in size_filter):
            current = product.get("final_score", 0.5)
            product["final_score"] = min(1.0, current + 0.15)
    
    return products
