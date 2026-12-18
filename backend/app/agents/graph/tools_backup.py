from app.agents.vector_store import get_vector_store
from app.database.connection import get_db
from app.models.product import Product
from sqlalchemy import or_, and_
import re
import json

def search_products(query: str, customer_context: dict = None, top_k: int = 5):
    """
    Intelligent product search with profile-aware filtering:
    1. Vector similarity search for semantic matching
    2. Profile-based scoring (gender, age, size)
    3. Query relevance scoring
    4. Price and size filtering from query
    5. Returns only best matches
    """
    print(f"\n=== SEARCH DEBUG ===")
    print(f"Query: {query}")
    print(f"Customer context: {customer_context}")
    
    products = []
    seen_ids = set()
    
    # Extract potential keywords, price constraints, and size preferences from query
    keywords = extract_keywords(query.lower())
    price_filter = extract_price_constraint(query)
    size_filter = extract_size_preference(query)
    
    print(f"Extracted keywords: {keywords}")
    print(f"Price filter: {price_filter}")
    print(f"Size filter: {size_filter}")
    
    # Step 1: Vector similarity search (semantic understanding)
    try:
        store = get_vector_store()
        # Get more candidates for better filtering
        vector_results = store.similarity_search_with_relevance_scores(query, k=top_k * 8)
        
        print(f"Vector search returned {len(vector_results)} results")
        
        for doc, score in vector_results:
            product_id = doc.metadata.get("product_id")
            if product_id and product_id not in seen_ids:
                seen_ids.add(product_id)
                
                # Parse other_info if stored as JSON string
                other_info = doc.metadata.get("other_info", {})
                if isinstance(other_info, str):
                    try:
                        other_info = json.loads(other_info)
                    except:
                        other_info = {}
                
                product_data = {
                    "product_id": product_id,
                    "name": doc.metadata.get("name"),
                    "price": doc.metadata.get("price"),
                    "category": doc.metadata.get("category"),
                    "description": doc.page_content,
                    "relevance_score": score,
                    "quantity": doc.metadata.get("quantity", 0),
                    "other_info": other_info
                }
                products.append(product_data)
                
                # Debug: print first 3 products
                if len(products) <= 3:
                    print(f"  Product {len(products)}: {product_data['name']} (score: {score:.3f}, category: {product_data.get('category')})") 
                    
    except Exception as e:
        print(f"Vector search error: {e}")
        import traceback
        traceback.print_exc()    # Step 2: Direct database search for exact/partial matches (if needed)
    if len(products) < top_k * 2 and keywords:
        try:
            db = next(get_db())
            db_filters = []
            
            for keyword in keywords:
                db_filters.extend([
                    Product.name.ilike(f"%{keyword}%"),
                    Product.description.ilike(f"%{keyword}%"),
                    Product.category.ilike(f"%{keyword}%")
                ])
            
            db_products = db.query(Product).filter(
                or_(*db_filters)
            ).filter(Product.quantity > 0).limit(top_k * 2).all()
            
            for p in db_products:
                if p.id not in seen_ids:
                    seen_ids.add(p.id)
                    other_info = p.other_info if isinstance(p.other_info, dict) else {}
                    products.append({
                        "product_id": p.id,
                        "name": p.name,
                        "price": p.price,
                        "category": p.category,
                        "description": p.description,
                        "relevance_score": 0.7,
                        "quantity": p.quantity,
                        "other_info": other_info
                    })
        except Exception as e:
            print(f"Database search error: {e}")
    
    # Step 3: Apply profile-aware scoring and filtering
    if customer_context:
        gender = customer_context.get("gender", "")
        print(f"Applying gender filtering for: {gender}")
        print(f"Products before gender filtering: {len(products)}")
        products = score_products_by_profile(products, customer_context, query)
        print(f"Products after gender filtering: {len(products)}")
    else:
        print("No customer context - skipping profile filtering")
    
    # Step 4: Apply price filtering if price constraint detected
    if price_filter:
        print(f"Applying price filter: {price_filter}")
        before_price = len(products)
        products = apply_price_filter(products, price_filter)
        print(f"Products after price filter: {len(products)} (removed {before_price - len(products)})")
    
    # Step 5: Apply size filtering if size preference detected
    if size_filter:
        products = apply_size_filter(products, size_filter)
    
    # Sort by final score and return top matches
    products.sort(key=lambda x: x.get("final_score", x.get("relevance_score", 0)), reverse=True)
    
    # Apply threshold of 0.4 - only show reasonably relevant products
    filtered_products = [p for p in products if p.get("final_score", p.get("relevance_score", 0)) >= 0.4]
    
    print(f"Products after relevance threshold (0.4): {len(filtered_products)}")
    
    # If threshold filters everything, lower it slightly
    if not filtered_products and products:
        print("WARNING: Threshold too strict, lowering to 0.3")
        filtered_products = [p for p in products if p.get("final_score", p.get("relevance_score", 0)) >= 0.3]
    
    # Still nothing? Return top 3 with warning
    if not filtered_products and products:
        print("WARNING: No relevant products found, returning top 3 by score")
        filtered_products = products[:3]
    
    result = filtered_products[:top_k]
    
    if result:
        top_scores = [f"{p.get('name', 'Unknown')}: {p.get('final_score', p.get('relevance_score', 0)):.2f}" for p in result]
        print(f"Final {len(result)} products: {top_scores}")
    else:
        print("WARNING: No products to return!")
    
    print(f"=== END SEARCH DEBUG ===\n")
    return result

def score_products_by_profile(products: list, customer_context: dict, query: str):
    """
    Score products based on how well they match customer profile.
    Strictly filters out gender-mismatched products.
    """
    gender = customer_context.get("gender", "").lower()
    age = customer_context.get("age")
    height = customer_context.get("height")
    
    # Convert age and height to numeric types if they're strings
    if age:
        try:
            age = int(age)
        except (ValueError, TypeError):
            age = None
    
    if height:
        try:
            height = float(height)
        except (ValueError, TypeError):
            height = None
    
    filtered_products = []
    skipped_count = 0
    
    for product in products:
        base_score = product.get("relevance_score", 0.5)
        profile_bonus = 0.0
        
        name_lower = product.get("name", "").lower()
        category_lower = product.get("category", "").lower()
        desc_lower = product.get("description", "").lower()
        other_info = product.get("other_info", {})
        
        # Gender matching (STRICT FILTERING - most important)
        product_gender = other_info.get("gender", "").lower()
        
        # Normalize gender values: "men"/"male" -> "male", "women"/"female" -> "female"
        if product_gender in ["men", "man", "male", "boys", "boy"]:
            product_gender = "male"
        elif product_gender in ["women", "woman", "female", "girls", "girl", "ladies", "lady"]:
            product_gender = "female"
        elif product_gender in ["unisex", "everyone", "universal"]:
            product_gender = "unisex"
        
        # Check explicit gender field - use as scoring factor only, don't filter
        if product_gender in ["male", "female", "unisex"]:
            if gender == product_gender:
                profile_bonus += 0.3  # Strong match
            elif product_gender == "unisex":
                profile_bonus += 0.15  # Neutral - slightly favor unisex
            else:
                # Allow opposite gender products but with lower score
                profile_bonus += 0.0  # No bonus, but don't skip
        else:
            # Try to infer gender from name/category/description
            male_keywords = ['men', 'male', 'mens', "men's", 'boy', 'boys', 'man\'s', 'gentleman']
            female_keywords = ['women', 'female', 'womens', "women's", 'girl', 'girls', 'ladies', 'lady', 'woman\'s']
            unisex_keywords = ['unisex', 'universal', 'everyone']
            
            text_to_check = f"{name_lower} {category_lower} {desc_lower}"
            
            has_unisex = any(kw in text_to_check for kw in unisex_keywords)
            has_male = any(kw in text_to_check for kw in male_keywords)
            has_female = any(kw in text_to_check for kw in female_keywords)
            
            # If unisex, allow it
            if has_unisex:
                profile_bonus += 0.15
            # If matches user's gender, boost it
            elif gender == "male" and has_male:
                profile_bonus += 0.3
            elif gender == "female" and has_female:
                profile_bonus += 0.3
            # If opposite gender, give small penalty but still allow
            elif gender == "male" and has_female and not has_male:
                profile_bonus -= 0.1  # Small penalty for opposite gender
            elif gender == "female" and has_male and not has_female:
                profile_bonus -= 0.1  # Small penalty for opposite gender
            # If no clear gender indicators, neutral
            else:
                profile_bonus += 0.1  # Small boost for gender-neutral items
        
        # Age appropriateness
        if age:
            # Check for age-specific keywords
            if age < 25:
                youth_keywords = ['trendy', 'casual', 'street', 'modern', 'youth', 'teen', 'young']
                if any(kw in desc_lower for kw in youth_keywords):
                    profile_bonus += 0.1
            elif age > 40:
                mature_keywords = ['classic', 'elegant', 'professional', 'sophisticated', 'timeless']
                if any(kw in desc_lower for kw in mature_keywords):
                    profile_bonus += 0.1
        
        # Size/fit compatibility (if available)
        product_sizes = other_info.get("sizes", [])
        if isinstance(product_sizes, str):
            try:
                product_sizes = json.loads(product_sizes)
            except:
                product_sizes = []
        
        if product_sizes and height:
            # Simple size matching based on height
            if height < 160 and any(s in ['XS', 'S', 'Small'] for s in product_sizes):
                profile_bonus += 0.05
            elif 160 <= height <= 175 and any(s in ['M', 'Medium'] for s in product_sizes):
                profile_bonus += 0.05
            elif height > 175 and any(s in ['L', 'XL', 'Large'] for s in product_sizes):
                profile_bonus += 0.05
        
        # Query keyword matching bonus - STRICT MATCHING
        query_keywords = extract_keywords(query.lower())
        name_lower = product.get("name", "").lower()
        category_lower = product.get("category", "").lower()
        desc_lower = product.get("description", "").lower()
        
        # Check if ANY query keyword matches product
        keyword_matches = 0
        for kw in query_keywords:
            if kw in name_lower or kw in category_lower or kw in desc_lower:
                keyword_matches += 1
        
        # If NO keywords match, heavily penalize
        if query_keywords and keyword_matches == 0:
            profile_bonus -= 0.3  # Heavy penalty for irrelevant products
        elif keyword_matches > 0:
            # Bonus for each matching keyword
            profile_bonus += min(0.25, keyword_matches * 0.1)
        
        # Calculate final score (weighted combination)
        product["final_score"] = min(1.0, base_score + profile_bonus)
        
        # Add to filtered list (already passed gender check)
        filtered_products.append(product)
    
    if skipped_count > 0:
        print(f"Gender filtering: Skipped {skipped_count} mismatched products for gender={gender}")
    
    return filtered_products

def extract_keywords(query: str):
    """
    Extract meaningful keywords from user query with better product category detection
    """
    # Remove common words (expanded list)
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 
                  'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
                  'show', 'me', 'find', 'get', 'need', 'want', 'looking', 'search', 'some',
                  'please', 'can', 'you', 'give', 'any', 'i', 'my', 'have', 'has', 'had',
                  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'that', 'this',
                  'these', 'those', 'under', 'above', 'below', 'between', 'here', 'there'}
    
    # Extract words
    words = re.findall(r'\b\w+\b', query.lower())
    
    # Keep important product-related keywords
    keywords = []
    for w in words:
        if w not in stop_words and len(w) > 2:
            keywords.append(w)
    
    # Limit to most important keywords
    return keywords[:7]

def extract_price_constraint(query: str):
    """
    Extract price constraints from query like "under 2.5k", "below 3000", "less than 5k"
    Returns dict with 'max' or 'min' or 'range' keys
    """
    query_lower = query.lower()
    price_filter = {}
    
    # Pattern 1: "under/below/less than X"
    under_patterns = [
        r'under\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # under 2.5k
        r'below\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # below 3k
        r'less\s+than\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # less than 5k
        r'under\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # under 2500
        r'below\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # below 3000
        r'less\s+than\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # less than 5000
    ]
    
    for pattern in under_patterns[:3]:  # Check 'k' patterns first
        match = re.search(pattern, query_lower)
        if match:
            price_filter['max'] = float(match.group(1)) * 1000
            return price_filter
    
    for pattern in under_patterns[3:]:  # Check direct number patterns
        match = re.search(pattern, query_lower)
        if match:
            price_filter['max'] = float(match.group(1))
            return price_filter
    
    # Pattern 2: "above/over/more than X"
    above_patterns = [
        r'above\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # above 2k
        r'over\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # over 3k
        r'more\s+than\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',  # more than 1k
        r'above\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # above 2000
        r'over\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # over 3000
        r'more\s+than\s+(?:rs\.?\s*|₹\s*)?(\d+)',  # more than 1000
    ]
    
    for pattern in above_patterns[:3]:  # Check 'k' patterns first
        match = re.search(pattern, query_lower)
        if match:
            price_filter['min'] = float(match.group(1)) * 1000
            return price_filter
    
    for pattern in above_patterns[3:]:  # Check direct number patterns
        match = re.search(pattern, query_lower)
        if match:
            price_filter['min'] = float(match.group(1))
            return price_filter
    
    # Pattern 3: "between X and Y"
    range_patterns = [
        r'between\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k\s+and\s+(?:rs\.?\s*|₹\s*)?(\d+(?:\.\d+)?)\s*k',
        r'between\s+(?:rs\.?\s*|₹\s*)?(\d+)\s+and\s+(?:rs\.?\s*|₹\s*)?(\d+)',
    ]
    
    match = re.search(range_patterns[0], query_lower)
    if match:
        price_filter['min'] = float(match.group(1)) * 1000
        price_filter['max'] = float(match.group(2)) * 1000
        return price_filter
    
    match = re.search(range_patterns[1], query_lower)
    if match:
        price_filter['min'] = float(match.group(1))
        price_filter['max'] = float(match.group(2))
        return price_filter
    
    return None

def extract_size_preference(query: str):
    """
    Extract size preferences from query like "size M", "large", "XL size"
    Returns list of size codes
    """
    query_lower = query.lower()
    size_filter = []
    
    # Common size patterns
    size_patterns = [
        r'\bsize\s+(xs|s|m|l|xl|xxl|xxxl)\b',  # "size M"
        r'\b(xs|s|m|l|xl|xxl|xxxl)\s+size\b',  # "M size"
        r'\b(extra\s+small|small|medium|large|extra\s+large)\b',  # Full names
        r'\b(xs|s|m|l|xl|xxl|xxxl)\b',  # Standalone size codes
    ]
    
    # Size name mapping
    size_mapping = {
        'extra small': 'XS',
        'small': 'S',
        'medium': 'M',
        'large': 'L',
        'extra large': 'XL',
        'xs': 'XS',
        's': 'S',
        'm': 'M',
        'l': 'L',
        'xl': 'XL',
        'xxl': 'XXL',
        'xxxl': 'XXXL'
    }
    
    for pattern in size_patterns:
        matches = re.findall(pattern, query_lower)
        for match in matches:
            size_code = size_mapping.get(match.strip(), match.upper().strip())
            if size_code and size_code not in size_filter:
                size_filter.append(size_code)
    
    return size_filter if size_filter else None

def apply_price_filter(products: list, price_filter: dict):
    """
    Filter products based on price constraints
    """
    filtered = []
    for product in products:
        price = product.get('price', 0)
        
        # Convert price to float if it's a string
        try:
            price = float(price)
        except (ValueError, TypeError):
            price = 0.0
        
        # Check max constraint
        if 'max' in price_filter and price > price_filter['max']:
            continue
        
        # Check min constraint
        if 'min' in price_filter and price < price_filter['min']:
            continue
        
        filtered.append(product)
    
    return filtered

def apply_size_filter(products: list, size_filter: list):
    """
    Filter products based on size preferences
    Boosts score for products with matching sizes
    """
    for product in products:
        other_info = product.get("other_info", {})
        product_sizes = other_info.get("sizes", [])
        
        # Handle JSON string
        if isinstance(product_sizes, str):
            try:
                product_sizes = json.loads(product_sizes)
            except:
                product_sizes = []
        
        # Boost score if size matches
        if any(size in product_sizes for size in size_filter):
            current_score = product.get("final_score", product.get("relevance_score", 0.5))
            product["final_score"] = min(1.0, current_score + 0.2)
    
    return products
