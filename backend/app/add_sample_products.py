#!/usr/bin/env python3
"""Add sample products including Libas kurti for Virtual Try-On demo"""

from app.database.connection import SessionLocal
# Import all models to ensure relationships work
from app.models.product import Product
from app.models.price_history import PriceHistory
from app.models.review import Review
from app.models.user import User
from app.utils.security import hash_password
import json

def add_sample_products():
    db = SessionLocal()
    
    try:
        # Delete existing products first
        deleted_count = db.query(Product).delete()
        db.commit()
        if deleted_count > 0:
            print(f"🗑️  Deleted {deleted_count} existing products")
        
        # Create a default retailer if none exists
        retailer = db.query(User).filter(User.role == "retailer").first()
        if not retailer:
            from app.models.user import UserRole
            retailer = User(
                email="retailer@demo.com",
                hashed_password=hash_password("password123"),
                role=UserRole.retailer
            )
            db.add(retailer)
            db.commit()
            db.refresh(retailer)
            print(f"✅ Created demo retailer (ID: {retailer.id})")
        
        products = [

    {
        "id": 36,
        "name": "Men's Supima Cotton Crewneck T-Shirt - Slate Blue",
        "price": 999.00,
        "description": "Ultra-soft Supima cotton men's t-shirt in slate blue with tailored shoulder seams for daily wear.",
        "category": "Clothing",
        "quantity": 90,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "men", "cotton", "blue", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Supima Cotton",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/5B7083/fff?text=Slate+Blue+Tee",
            "aiReviewSummary": "Breathable everyday men's tee with a clean neckline that resists stretching."
        }
    },
    {
        "id": 37,
        "name": "Men's Heavyweight Boxy T-Shirt - Ecru",
        "price": 1149.00,
        "description": "240 GSM combed cotton boxy-fit men's t-shirt in off-white ecru for modern streetwear styling.",
        "category": "Clothing",
        "quantity": 75,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "men", "oversized", "streetwear", "ecru"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Heavyweight Cotton",
            "care": "Machine wash cold inside out",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/EFECE6/222?text=Ecru+Boxy+Tee",
            "aiReviewSummary": "Thick, structured drape that pairs well with relaxed trousers or cargos."
        }
    },
    {
        "id": 38,
        "name": "Men's Textured Knit Polo T-Shirt - Chocolate Brown",
        "price": 1499.00,
        "description": "Breathable open-knit cotton polo t-shirt in rich chocolate brown with Johnny collar for smart-casual outings.",
        "category": "Clothing",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["polo", "tshirt", "men", "brown", "smart-casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Knit",
            "care": "Gentle machine wash, flat dry",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/4E3629/fff?text=Knit+Polo",
            "aiReviewSummary": "Elevated knit texture that bridges casual tees and collared shirts."
        }
    },
    {
        "id": 39,
        "name": "Men's Pique Cotton Polo - Forest Green",
        "price": 1299.00,
        "description": "Classic forest green pique polo shirt with two-button placket and ribbed sleeve cuffs.",
        "category": "Clothing",
        "quantity": 80,
        "retailer_id": retailer.id,
        "tags": ["polo", "tshirt", "men", "green", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Pique",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/224229/fff?text=Forest+Polo",
            "aiReviewSummary": "Crisp collar and deep green shade ideal for weekend or casual Friday wear."
        }
    },
    {
        "id": 40,
        "name": "Men's Henley Neck Full-Sleeve T-Shirt - Charcoal",
        "price": 1199.00,
        "description": "Slub cotton charcoal Henley t-shirt with three-button placket and raglan sleeves.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "henley", "men", "charcoal", "full-sleeve"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Cotton Slub Jersey",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/33373B/fff?text=Charcoal+Henley",
            "aiReviewSummary": "Comfortable layering top with subtle slub texture."
        }
    },
    {
        "id": 41,
        "name": "Men's Striped Breton T-Shirt - Navy & Ivory",
        "price": 1049.00,
        "description": "Classic navy and ivory horizontal-striped crewneck cotton t-shirt for effortless weekend style.",
        "category": "Clothing",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "striped", "men", "navy", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Organic Cotton",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/1C2E4A/fff?text=Striped+Tee",
            "aiReviewSummary": "Timeless nautical stripe pattern with soft breathable fabric."
        }
    },
    {
        "id": 42,
        "name": "Men's Seamless Running T-Shirt - Cobalt Blue",
        "price": 1099.00,
        "description": "Lightweight sweat-wicking athletic t-shirt with reflective trim for running and gym training.",
        "category": "Clothing",
        "quantity": 85,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "sports", "running", "men", "blue"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Recycled Polyester Mesh",
            "care": "Machine wash cold, quick dry",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/0047AB/fff?text=Cobalt+Sport+Tee",
            "aiReviewSummary": "Zero-chafe flatlock seams and rapid moisture evaporation."
        }
    },
    {
        "id": 43,
        "name": "Men's Oxford Button-Down Shirt - Sky Blue",
        "price": 1699.00,
        "description": "Tailored sky blue Oxford cotton shirt with button-down collar for office and smart-casual wear.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["shirt", "oxford", "men", "blue", "office"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Oxford",
            "care": "Machine wash warm, medium iron",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/87CEEB/222?text=Oxford+Shirt",
            "aiReviewSummary": "Durable weave that looks sharp tucked in or worn open over a white tee."
        }
    },
    {
        "id": 44,
        "name": "Men's Crisp White Poplin Formal Shirt",
        "price": 1799.00,
        "description": "Wrinkle-resistant pure cotton white formal shirt with spread collar and mitered cuffs.",
        "category": "Clothing",
        "quantity": 75,
        "retailer_id": retailer.id,
        "tags": ["shirt", "formal", "men", "white", "office"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Egyptian Cotton Poplin",
            "care": "Machine wash gentle, warm iron",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/FAFAFA/222?text=Formal+White+Shirt",
            "aiReviewSummary": "Clean executive fit with crisp collar structure."
        }
    },
    {
        "id": 45,
        "name": "Men's Burgundy Satin-Weave Evening Shirt",
        "price": 1999.00,
        "description": "Deep burgundy slim-tailored cotton-satin shirt designed for evening dinners and cocktail nights.",
        "category": "Clothing",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["shirt", "party", "men", "burgundy", "evening"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Cotton Sateen",
            "care": "Cold gentle wash",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6A1B29/fff?text=Burgundy+Shirt",
            "aiReviewSummary": "Subtle sheen and rich burgundy tone that pairs cleanly with black trousers."
        }
    },
    {
        "id": 46,
        "name": "Men's Sage Green Linen-Cotton Resort Shirt",
        "price": 1849.00,
        "description": "Relaxed short-sleeve Cuban collar shirt in sage green linen-cotton blend for summer days.",
        "category": "Clothing",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["shirt", "linen", "men", "sage", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "55% Linen, 45% Cotton",
            "care": "Machine wash cold, line dry",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/8A9A5B/fff?text=Sage+Resort+Shirt",
            "aiReviewSummary": "Breezy camp collar and cool linen blend built for hot weather."
        }
    },
    {
        "id": 47,
        "name": "Men's Charcoal Brushed Flannel Overshirt",
        "price": 2199.00,
        "description": "Mid-weight brushed cotton flannel overshirt with dual chest flap pockets for effortless layering.",
        "category": "Clothing",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["shirt", "overshirt", "flannel", "men", "charcoal"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "100% Brushed Cotton Flannel",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/424649/fff?text=Flannel+Overshirt",
            "aiReviewSummary": "Soft interior brush; works as a standalone shirt or light jacket."
        }
    },
    {
        "id": 48,
        "name": "Men's Relaxed Pleated Trousers - Taupe",
        "price": 2299.00,
        "description": "Modern single-pleat relaxed-tapered trousers in warm taupe for smart-casual and office dressing.",
        "category": "Clothing",
        "quantity": 50,
        "retailer_id": retailer.id,
        "tags": ["trousers", "pants", "pleated", "men", "taupe"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Polyester Viscose Stretch",
            "care": "Machine wash cold, low iron",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/8B857C/fff?text=Pleated+Trousers",
            "aiReviewSummary": "Fluid drape and roomy thigh cut with a clean ankle taper."
        }
    },
    {
        "id": 49,
        "name": "Men's Olive Ripstop Cargo Pants",
        "price": 2199.00,
        "description": "Tapered olive utility cargo pants with gusseted side pockets and articulated knees.",
        "category": "Clothing",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["cargo", "pants", "trousers", "men", "olive"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Cotton Ripstop",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/4B5320/fff?text=Olive+Cargos",
            "aiReviewSummary": "Durable ripstop weave with streamlined cargo pockets that do not bulge."
        }
    },
    {
        "id": 50,
        "name": "Men's Straight-Fit Selvedge Blue Jeans",
        "price": 2799.00,
        "description": "Mid-wash straight-leg men's jeans crafted from 13 oz rigid-look cotton denim.",
        "category": "Clothing",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["jeans", "denim", "men", "blue", "straight-fit"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Denim",
            "care": "Wash cold inside out",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/3A5F8A/fff?text=Straight+Jeans",
            "aiReviewSummary": "Authentic vintage denim feel with a versatile straight leg."
        }
    },
    {
        "id": 51,
        "name": "Men's Jet Black Stretch Slim Jeans",
        "price": 2099.00,
        "description": "Stay-black slim-fit jeans with 2% elastane for all-day mobility from day to night.",
        "category": "Clothing",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["jeans", "denim", "men", "black", "slim-fit"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "98% Cotton, 2% Elastane",
            "care": "Cold wash with dark colors",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/181818/fff?text=Black+Jeans",
            "aiReviewSummary": "Deep fade-resistant black dye and comfortable stretch."
        }
    },
    {
        "id": 52,
        "name": "Men's Navy Tailored Formal Trousers",
        "price": 2199.00,
        "description": "Flat-front navy formal trousers with crisp center crease and hidden hook closure.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["trousers", "formal", "men", "navy", "office"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Terry Rayon Stretch",
            "care": "Machine wash gentle or dry clean",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/14213D/fff?text=Navy+Trousers",
            "aiReviewSummary": "Sharp office staple that resists creasing during commutes."
        }
    },
    {
        "id": 53,
        "name": "Men's Ivory Linen Drawstring Trousers",
        "price": 1949.00,
        "description": "Relaxed ivory linen-blend trousers with elasticated waist and concealed drawstring for summer comfort.",
        "category": "Clothing",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["trousers", "linen", "men", "ivory", "summer"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Linen Cotton Blend",
            "care": "Machine wash cold, line dry",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/F3EFE0/222?text=Linen+Trousers",
            "aiReviewSummary": "Ultra-light summer pants ideal for vacations and warm-weather lounging."
        }
    },
    {
        "id": 54,
        "name": "Men's Tan Faux Suede Trucker Jacket",
        "price": 3499.00,
        "description": "Structured tan suede-finish trucker jacket with metal snap buttons and welt pockets.",
        "category": "Clothing",
        "quantity": 30,
        "retailer_id": retailer.id,
        "tags": ["jacket", "suede", "men", "tan", "outerwear"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Microfiber Faux Suede",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/B88655/fff?text=Suede+Jacket",
            "aiReviewSummary": "Rich velvety texture that elevates a plain white tee and dark jeans."
        }
    },
    {
        "id": 55,
        "name": "Men's Textured Charcoal Relaxed Blazer",
        "price": 4499.00,
        "description": "Soft-shouldered charcoal textured blazer designed for modern office and evening events.",
        "category": "Clothing",
        "quantity": 25,
        "retailer_id": retailer.id,
        "tags": ["blazer", "jacket", "men", "charcoal", "formal"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Wool Viscose Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/383C42/fff?text=Charcoal+Blazer",
            "aiReviewSummary": "Comfortable unstructured shoulder line that works over shirts or knit polos."
        }
    },
    {
        "id": 56,
        "name": "Men's Navy Quilted Lightweight Puffer Jacket",
        "price": 2999.00,
        "description": "Packable channel-quilted navy puffer jacket with stand collar and zippered pockets.",
        "category": "Clothing",
        "quantity": 35,
        "retailer_id": retailer.id,
        "tags": ["jacket", "puffer", "winter", "men", "navy"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Water-Repellent Nylon & Recycled Fill",
            "care": "Machine wash cold gentle",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/1B2A4A/fff?text=Navy+Puffer",
            "aiReviewSummary": "Warm without bulk and packs easily into a travel bag."
        }
    },
    {
        "id": 57,
        "name": "Men's Olive Cotton-Twill Harrington Jacket",
        "price": 2799.00,
        "description": "Classic British-inspired olive Harrington jacket with funnel collar and tartan check lining.",
        "category": "Clothing",
        "quantity": 32,
        "retailer_id": retailer.id,
        "tags": ["jacket", "harrington", "men", "olive", "outerwear"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Twill",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/556832/fff?text=Harrington+Jacket",
            "aiReviewSummary": "Timeless mid-season layer with crisp collar detailing."
        }
    },
    {
        "id": 58,
        "name": "Men's Merino-Blend Crewneck Sweater - Oatmeal",
        "price": 1999.00,
        "description": "Fine-gauge oatmeal knit crewneck sweater ideal for layering over collared shirts.",
        "category": "Clothing",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["sweater", "knitwear", "men", "oatmeal", "winter"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Merino Wool & Cotton Blend",
            "care": "Hand wash cold, dry flat",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/D8CFC0/222?text=Oatmeal+Sweater",
            "aiReviewSummary": "Soft, non-itchy knit with a clean ribbed hem."
        }
    },
    {
        "id": 59,
        "name": "Men's Ivory Pure Linen Straight Kurta",
        "price": 1899.00,
        "description": "Minimalist ivory linen-cotton straight kurta with concealed placket for daytime festive and casual ethnic wear.",
        "category": "Clothing",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["kurta", "ethnic", "men", "ivory", "linen"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Linen Cotton Blend",
            "care": "Gentle machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/F6F2E9/222?text=Ivory+Linen+Kurta",
            "aiReviewSummary": "Breathable and understated; pairs effortlessly with white pyjamas or chinos."
        }
    },
    {
        "id": 60,
        "name": "Men's Pastel Mint Chikankari Embroidered Kurta Set",
        "price": 2899.00,
        "description": "Pastel mint cotton kurta featuring tone-on-tone Chikankari threadwork paired with white straight trousers.",
        "category": "Clothing",
        "quantity": 35,
        "retailer_id": retailer.id,
        "tags": ["kurta", "kurta-set", "ethnic", "men", "mint", "festive"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton with Chikankari Embroidery",
            "care": "Hand wash cold or dry clean",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/B8E0D2/222?text=Mint+Chikankari+Kurta",
            "aiReviewSummary": "Refined artisanal embroidery suited for daytime weddings and mehendi events."
        }
    },
    {
        "id": 61,
        "name": "Men's Midnight Navy Silk-Blend Kurta Pyjama Set",
        "price": 3299.00,
        "description": "Rich midnight navy silk-blend kurta with subtle woven jacquard collar and matching churidar.",
        "category": "Clothing",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["kurta-set", "ethnic", "men", "navy", "wedding"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Banarasi Silk Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/121E36/fff?text=Navy+Silk+Kurta",
            "aiReviewSummary": "Elegant evening festive luster with soft cotton lining inside."
        }
    },
    {
        "id": 62,
        "name": "Men's Mustard Yellow Cotton Short Kurta",
        "price": 1299.00,
        "description": "Versatile mustard yellow cotton short kurta with wooden buttons for office ethnic days or Haldi functions.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["kurta", "short-kurta", "ethnic", "men", "yellow"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Handloom Cotton",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/E1AD01/222?text=Mustard+Short+Kurta",
            "aiReviewSummary": "Easy-wearing hip-length cut that looks great with blue jeans."
        }
    },
    {
        "id": 63,
        "name": "Men's Wine Jacquard Nehru Jacket",
        "price": 2499.00,
        "description": "Structured deep wine woven jacquard Nehru bundi jacket with mandarin collar and pocket square.",
        "category": "Clothing",
        "quantity": 38,
        "retailer_id": retailer.id,
        "tags": ["nehru-jacket", "jacket", "ethnic", "men", "wine", "festive"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Silk Jacquard Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/5E1928/fff?text=Wine+Nehru+Jacket",
            "aiReviewSummary": "Instantly elevates a plain ivory or black kurta for festive nights."
        }
    },
    {
        "id": 64,
        "name": "Men's Emerald Green Bandhgala Suit Set",
        "price": 5999.00,
        "description": "Tailored emerald green Jodhpuri bandhgala jacket with metallic crest buttons and matching trousers.",
        "category": "Clothing",
        "quantity": 20,
        "retailer_id": retailer.id,
        "tags": ["bandhgala", "suit", "ethnic", "men", "emerald", "wedding"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Textured Suiting & Satin Lining",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/0B5345/fff?text=Emerald+Bandhgala",
            "aiReviewSummary": "Sharp high-neck silhouette ideal for wedding receptions and formal celebrations."
        }
    },
    {
        "id": 65,
        "name": "Men's Teal Printed Cotton Lounge Shorts",
        "price": 949.00,
        "description": "Relaxed teal botanical-print cotton shorts with elastic waistband and deep side pockets.",
        "category": "Clothing",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["shorts", "men", "teal", "summer", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Cotton Poplin",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/2A6F7B/fff?text=Teal+Shorts",
            "aiReviewSummary": "Light and airy summer shorts with comfortable above-knee length."
        }
    },
    {
        "id": 66,
        "name": "Men's Black Compression Gym Shorts",
        "price": 1199.00,
        "description": "2-in-1 athletic training shorts with supportive inner compression liner and towel loop.",
        "category": "Clothing",
        "quantity": 75,
        "retailer_id": retailer.id,
        "tags": ["shorts", "gym", "sports", "men", "black"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Polyester Spandex",
            "care": "Machine wash cold",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/1A1A1A/fff?text=Gym+Shorts",
            "aiReviewSummary": "Secure phone pocket on the inner liner keeps your phone steady while running."
        }
    },
    {
        "id": 67,
        "name": "Men's Cognac Tan Leather Penny Loafers",
        "price": 3299.00,
        "description": "Hand-burnished cognac tan genuine leather penny loafers with cushioned memory-foam footbed.",
        "category": "Shoes",
        "quantity": 35,
        "retailer_id": retailer.id,
        "tags": ["shoes", "loafers", "leather", "men", "tan", "smart-casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Full-Grain Leather & TPR Outsole",
            "care": "Condition with neutral leather cream",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/9A4E1C/fff?text=Penny+Loafers",
            "aiReviewSummary": "Supple leather upper that pairs equally well with chinos or kurta sets."
        }
    },
    {
        "id": 68,
        "name": "Men's Black Leather Derby Formal Shoes",
        "price": 3599.00,
        "description": "Classic black full-grain leather derby lace-up shoes with anti-slip rubber-injected sole.",
        "category": "Shoes",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["shoes", "formal", "derby", "men", "black", "leather"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Genuine Leather",
            "care": "Polish with black shoe wax",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/161616/fff?text=Black+Derbies",
            "aiReviewSummary": "All-day office comfort with a clean rounded toe box."
        }
    },
    {
        "id": 69,
        "name": "Men's Ivory Embroidered Ethnic Mojaris",
        "price": 1799.00,
        "description": "Handcrafted ivory silk-thread embroidered men's juttis with double-padded sole for weddings.",
        "category": "Shoes",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["shoes", "mojari", "jutti", "ethnic", "men", "ivory"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Faux Silk Upper & Cushioned Leather Sole",
            "care": "Wipe gently with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/EDE6D6/222?text=Ethnic+Mojaris",
            "aiReviewSummary": "Zero bite at the heel and matches almost any festive kurta or sherwani."
        }
    },
    {
        "id": 70,
        "name": "Men's Retro Grey & Suede Court Sneakers",
        "price": 3199.00,
        "description": "Vintage-inspired grey suede and nylon sneakers with gum rubber outsole for everyday street style.",
        "category": "Shoes",
        "quantity": 50,
        "retailer_id": retailer.id,
        "tags": ["shoes", "sneakers", "men", "grey", "suede", "casual"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Suede, Mesh & Gum Rubber",
            "care": "Clean suede with dry brush",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/7D8287/fff?text=Retro+Sneakers",
            "aiReviewSummary": "Lightweight retro trainer with great arch support for daily walking."
        }
    },
    {
        "id": 71,
        "name": "Men's Olive Knit Slip-On Walking Shoes",
        "price": 2299.00,
        "description": "Breathable stretch-knit slip-on sneakers in olive green with shock-absorbing EVA midsole.",
        "category": "Shoes",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["shoes", "walking", "slip-on", "men", "olive"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Engineered Knit & EVA Foam",
            "care": "Hand wash cold, air dry",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/5A6349/fff?text=Knit+Walkers",
            "aiReviewSummary": "Featherlight sock-like fit ideal for travel and airport days."
        }
    },
    {
        "id": 72,
        "name": "Men's Dark Brown Suede Chukka Boots",
        "price": 3899.00,
        "description": "Two-eyelet dark brown suede desert chukka boots with crepe-textured flexible outsole.",
        "category": "Shoes",
        "quantity": 28,
        "retailer_id": retailer.id,
        "tags": ["shoes", "boots", "chukka", "men", "brown", "suede"],
        "other_info": {
            "gender": "male",
            "sizes": ["M", "L", "XL"],
            "material": "Genuine Suede Leather",
            "care": "Use suede protector spray",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/4A3222/fff?text=Chukka+Boots",
            "aiReviewSummary": "Smart-casual boot that works year-round with jeans or chinos."
        }
    },
    {
        "id": 73,
        "name": "Men's Criss-Cross Tan Leather Kolhapuri Sandals",
        "price": 1499.00,
        "description": "Handcrafted tan leather casual sandals with cushioned footbed for summer and ethnic wear.",
        "category": "Shoes",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["shoes", "sandals", "leather", "men", "tan"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Vegetable-Tanned Leather",
            "care": "Wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/A66332/fff?text=Leather+Sandals",
            "aiReviewSummary": "Breaks in quickly and adds an earthy touch to kurtas or linen pants."
        }
    },
    {
        "id": 74,
        "name": "Men's High-Top Black & White Canvas Sneakers",
        "price": 2499.00,
        "description": "Classic high-top black cotton canvas sneakers with reinforced rubber toe cap.",
        "category": "Shoes",
        "quantity": 48,
        "retailer_id": retailer.id,
        "tags": ["shoes", "sneakers", "high-top", "men", "black"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Heavy Cotton Canvas & Rubber",
            "care": "Spot clean with mild soap",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/232323/fff?text=High+Top+Sneakers",
            "aiReviewSummary": "Iconic street staple with cushioned Ortholite-style insole."
        }
    },
    {
        "id": 75,
        "name": "Men's Chronograph Brown Leather Strap Watch",
        "price": 4299.00,
        "description": "42mm brushed stainless steel chronograph watch with deep blue dial and tan leather strap.",
        "category": "Accessories",
        "quantity": 30,
        "retailer_id": retailer.id,
        "tags": ["watch", "accessories", "men", "chronograph", "leather"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Stainless Steel & Genuine Leather",
            "care": "Wipe with microfiber cloth, water-resistant to 5 ATM",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/1E355E/fff?text=Chrono+Watch",
            "aiReviewSummary": "Balanced dial proportions that dress up both shirts and blazers."
        }
    },
    {
        "id": 76,
        "name": "Men's RFID-Blocking Full-Grain Leather Bifold Wallet",
        "price": 1299.00,
        "description": "Slim espresso brown leather bifold wallet with 6 card slots, coin pouch, and RFID protection.",
        "category": "Accessories",
        "quantity": 80,
        "retailer_id": retailer.id,
        "tags": ["wallet", "leather", "accessories", "men", "brown"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Full-Grain Leather",
            "care": "Wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/4B3621/fff?text=Leather+Wallet",
            "aiReviewSummary": "Compact profile that fits front pockets without bulk."
        }
    },
    {
        "id": 77,
        "name": "Men's Matte Black Aviator Polarized Sunglasses",
        "price": 1599.00,
        "description": "Lightweight stainless steel matte black aviator sunglasses with UV400 polarized grey lenses.",
        "category": "Accessories",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["sunglasses", "aviator", "accessories", "men", "black"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Stainless Steel Frame & Polarized TAC Lens",
            "care": "Clean with lens spray and microfiber cloth",
            "origin": "China",
            "imageUrl": "https://placehold.co/400x400/202124/fff?text=Black+Aviators",
            "aiReviewSummary": "Comfortable nose pads and crisp glare reduction for driving."
        }
    },
    {
        "id": 78,
        "name": "Men's Tan Leather & Canvas Weekender Duffel Bag",
        "price": 3799.00,
        "description": "Spacious 40L waxed canvas travel duffel bag with genuine tan leather handles and shoe compartment.",
        "category": "Accessories",
        "quantity": 25,
        "retailer_id": retailer.id,
        "tags": ["bag", "duffel", "travel", "accessories", "men"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Waxed Cotton Canvas & Full-Grain Leather",
            "care": "Spot clean canvas with damp cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6B5B45/fff?text=Weekender+Duffel",
            "aiReviewSummary": "Cabin-sized travel bag ideal for 2-3 day weekend trips."
        }
    },
    {
        "id": 79,
        "name": "Men's Braided Elastic Casual Belt - Navy",
        "price": 899.00,
        "description": "Stretch woven navy belt with tan leather trim and antique brass buckle for chinos and shorts.",
        "category": "Accessories",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["belt", "casual", "accessories", "men", "navy"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Woven Elastic & Leather Trim",
            "care": "Wipe clean with damp cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/23395D/fff?text=Braided+Belt",
            "aiReviewSummary": "Pin-anywhere braided weave gives an exact custom fit."
        }
    },
    {
        "id": 80,
        "name": "Men's Washed Cotton Baseball Cap - Khaki",
        "price": 699.00,
        "description": "Unstructured 6-panel washed cotton twill dad cap in khaki with adjustable brass strap.",
        "category": "Accessories",
        "quantity": 90,
        "retailer_id": retailer.id,
        "tags": ["cap", "hat", "accessories", "men", "khaki"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Washed Cotton Twill",
            "care": "Hand wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/C3B091/222?text=Khaki+Cap",
            "aiReviewSummary": "Broken-in soft crown that pairs easily with casual weekend outfits."
        }
    },
    {
        "id": 81,
        "name": "Men's Black Leather Crossbody Messenger Sling",
        "price": 1899.00,
        "description": "Compact textured black leather crossbody bag for daily essentials, tablet, and charger.",
        "category": "Accessories",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["bag", "sling", "crossbody", "accessories", "men", "black"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Pebbled Genuine Leather",
            "care": "Wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/1E1E1E/fff?text=Mens+Sling+Bag",
            "aiReviewSummary": "Sleek hands-free organizer for city commutes and travel."
        }
    },
    {
        "id": 82,
        "name": "Men's Textured Silk Tie & Pocket Square Set - Navy",
        "price": 1299.00,
        "description": "Woven navy micro-dot silk necktie paired with a matching printed pocket square in a gift box.",
        "category": "Accessories",
        "quantity": 50,
        "retailer_id": retailer.id,
        "tags": ["tie", "formal", "accessories", "men", "navy"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "100% Mulberry Silk",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/16264C/fff?text=Silk+Tie+Set",
            "aiReviewSummary": "Knots cleanly with a balanced 7.5 cm blade width."
        }
    },
    {
        "id": 83,
        "name": "Men's Handwoven Banarasi Ethnic Stole - Maroon & Gold",
        "price": 1599.00,
        "description": "Rich maroon Banarasi silk-blend festive stole with antique gold zari border for kurtas and sherwanis.",
        "category": "Accessories",
        "quantity": 35,
        "retailer_id": retailer.id,
        "tags": ["stole", "shawl", "ethnic", "accessories", "men", "maroon"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Banarasi Silk Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6E1423/fff?text=Banarasi+Stole",
            "aiReviewSummary": "Adds an instant royal wedding-guest finish over solid ivory or black kurtas."
        }
    },
    {
        "id": 84,
        "name": "Men's Brushed Silver Cuff Bracelet & Ring Set",
        "price": 999.00,
        "description": "Minimalist 316L stainless steel brushed silver open cuff bracelet with matching band ring.",
        "category": "Accessories",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["bracelet", "jewelry", "accessories", "men", "silver"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "316L Surgical Stainless Steel",
            "care": "Wipe with soft dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/B0B5B9/222?text=Silver+Cuff+Set",
            "aiReviewSummary": "Tarnish-resistant finish with subtle everyday wrist presence."
        }
    },
    {
        "id": 85,
        "name": "Men's Anti-Theft Slim Laptop Backpack - Charcoal",
        "price": 2799.00,
        "description": "Water-resistant 15.6-inch laptop backpack with luggage trolley sleeve and hidden back passport pocket.",
        "category": "Accessories",
        "quantity": 42,
        "retailer_id": retailer.id,
        "tags": ["backpack", "bag", "laptop", "office", "accessories", "men"],
        "other_info": {
            "gender": "male",
            "sizes": ["S", "M", "L", "XL"],
            "material": "Ballistic Polyester & Microfiber Trim",
            "care": "Wipe with damp cloth",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/2E3440/fff?text=Laptop+Backpack",
            "aiReviewSummary": "Slim structured silhouette that stands upright and protects work electronics."
        }
    },
    {
        "id": 2545,
        "name": "Libas Women Purple Printed Kurti",
        "price": 1199.00,
        "description": "Purple printed kurti with breathable rayon fabric. Suitable for both office and casual wear.",
        "category": "Clothing",
        "quantity": 50,
        "retailer_id": retailer.id,
        "tags": ["kurti", "women", "ethnic", "purple"],
        "other_info": {
            "material": "Rayon",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "http://localhost:8000/api/viton/test-cloth/11028_00",
            "aiReviewSummary": "Customers love the comfortable fit and vibrant color of this kurti."
        }
    },
    {
        "id": 1234,
        "name": "Classic White Tee",
        "price": 799.00,
        "description": "Soft cotton basic white t-shirt. Perfect for everyday wear.",
        "category": "Clothing",
        "quantity": 100,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "basic", "cotton", "white"],
        "other_info": {
            "material": "100% Cotton",
            "care": "Machine wash",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/fff/333?text=White+Tee",
            "aiReviewSummary": "Great basic tee with excellent quality."
        }
    },
    {
        "id": 212,
        "name": "Denim Jacket",
        "price": 2499.00,
        "description": "Vintage wash denim jacket. Classic style.",
        "category": "Clothing",
        "quantity": 30,
        "retailer_id": retailer.id,
        "tags": ["jacket", "denim", "outerwear"],
        "other_info": {
            "material": "Denim",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6699cc/fff?text=Denim+Jacket",
            "aiReviewSummary": "Stylish and durable denim jacket."
        }
    },
    {
        "id": 312,
        "name": "Running Shoes",
        "price": 3999.00,
        "description": "High performance running shoes with cushioned sole.",
        "category": "Shoes",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["shoes", "running", "sports"],
        "other_info": {
            "material": "Mesh & Synthetic",
            "care": "Wipe with damp cloth",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/ff6600/fff?text=Running+Shoes",
            "aiReviewSummary": "Comfortable shoes for long runs."
        }
    },
    {
        "id": 412,
        "name": "Leather Handbag",
        "price": 4999.00,
        "description": "Genuine leather handbag with multiple compartments.",
        "category": "Accessories",
        "quantity": 20,
        "retailer_id": retailer.id,
        "tags": ["bag", "leather", "accessories"],
        "other_info": {
            "material": "Genuine Leather",
            "care": "Wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/8B4513/fff?text=Leather+Bag",
            "aiReviewSummary": "Premium quality leather bag."
        }
    },
    {
        "id": 512,
        "name": "Charcoal Oversized Cotton T-Shirt",
        "price": 899.00,
        "description": "Relaxed oversized t-shirt in heavyweight combed cotton for casual streetwear.",
        "category": "Clothing",
        "quantity": 85,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "oversized", "cotton", "charcoal", "casual"],
        "other_info": {
            "material": "100% Combed Cotton",
            "care": "Machine wash cold inside out",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/36454F/fff?text=Charcoal+Tee",
            "aiReviewSummary": "Structured drop-shoulder fit that holds its shape after washing."
        }
    },
    {
        "id": 621,
        "name": "Navy Crewneck Tee",
        "price": 699.00,
        "description": "Breathable everyday navy crew neck t-shirt with ribbed collar.",
        "category": "Clothing",
        "quantity": 95,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "tee", "navy", "everyday", "cotton"],
        "other_info": {
            "material": "Cotton Jersey",
            "care": "Machine wash warm",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/001f3f/fff?text=Navy+Tee",
            "aiReviewSummary": "Reliable staple tee with soft feel and clean stitching."
        }
    },
    {
        "id": 712,
        "name": "Olive Graphic Streetwear T-Shirt",
        "price": 1099.00,
        "description": "Olive green graphic t-shirt with minimalist back print and relaxed cut.",
        "category": "Clothing",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "graphic", "olive", "streetwear"],
        "other_info": {
            "material": "100% Cotton",
            "care": "Cold gentle wash, do not iron print",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/556B2F/fff?text=Olive+Graphic+Tee",
            "aiReviewSummary": "Crisp graphic print and trendy olive shade."
        }
    },
    {
        "id": 812,
        "name": "Black Athletic Dry-Fit Tee",
        "price": 949.00,
        "description": "Moisture-wicking athletic t-shirt designed for gym workouts and training.",
        "category": "Clothing",
        "quantity": 75,
        "retailer_id": retailer.id,
        "tags": ["tshirt", "sports", "gym", "black", "athletic"],
        "other_info": {
            "material": "Polyester Elastane",
            "care": "Machine wash cold, line dry",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/111111/fff?text=Black+Gym+Tee",
            "aiReviewSummary": "Lightweight and quick-drying during intense workouts."
        }
    },
    {
        "id": 911,
        "name": "Pastel Pink Ribbed Crop Top",
        "price": 749.00,
        "description": "Soft ribbed crop top in pastel pink for brunch, college, or casual outings.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["top", "women", "pink", "casual", "ribbed"],
        "other_info": {
            "material": "Cotton Spandex",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/FFB6C1/333?text=Pink+Crop+Top",
            "aiReviewSummary": "Stretchy, flattering fit with soft fabric."
        }
    },
    {
        "id": 101,
        "name": "White Linen Mandarin Collar Shirt",
        "price": 1799.00,
        "description": "Crisp white linen shirt with mandarin collar for smart-casual and office wear.",
        "category": "Clothing",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["shirt", "linen", "white", "office", "smart-casual"],
        "other_info": {
            "material": "100% Linen",
            "care": "Gentle wash or dry clean",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/F8F9FA/333?text=Linen+Shirt",
            "aiReviewSummary": "Airy and polished look for warm weather."
        }
    },
    {
        "id": 112,
        "name": "Beige Relaxed Chino Trousers",
        "price": 1899.00,
        "description": "Tailored beige chinos with stretch cotton weave for work or weekend wear.",
        "category": "Clothing",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["chinos", "trousers", "beige", "office", "casual"],
        "other_info": {
            "material": "Cotton Twill Blend",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/F5F5DC/333?text=Beige+Chinos",
            "aiReviewSummary": "Versatile pants that dress up or down easily."
        }
    },
    {
        "id": 121,
        "name": "Dark Indigo Slim Fit Jeans",
        "price": 2199.00,
        "description": "Dark indigo stretch denim jeans with clean five-pocket styling.",
        "category": "Clothing",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["jeans", "denim", "indigo", "slim-fit", "casual"],
        "other_info": {
            "material": "Cotton Denim with Elastane",
            "care": "Wash inside out in cold water",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/1B263B/fff?text=Indigo+Jeans",
            "aiReviewSummary": "Comfortable stretch with a sharp dark wash."
        }
    },
    {
        "id": 131,
        "name": "Emerald Green Georgette Anarkali Kurti",
        "price": 1899.00,
        "description": "Flowy emerald green georgette kurti with subtle gold border for festive occasions.",
        "category": "Clothing",
        "quantity": 35,
        "retailer_id": retailer.id,
        "tags": ["kurti", "women", "ethnic", "festive", "green"],
        "other_info": {
            "material": "Georgette",
            "care": "Dry clean recommended",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/046307/fff?text=Emerald+Kurti",
            "aiReviewSummary": "Elegant drape and rich festive color."
        }
    },
    {
        "id": 141,
        "name": "Mustard Yellow Cotton Straight Kurti",
        "price": 999.00,
        "description": "Everyday mustard yellow cotton straight kurti with side slits and pocket detail.",
        "category": "Clothing",
        "quantity": 65,
        "retailer_id": retailer.id,
        "tags": ["kurti", "women", "ethnic", "cotton", "yellow"],
        "other_info": {
            "material": "100% Cotton",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/FFDB58/333?text=Mustard+Kurti",
            "aiReviewSummary": "Easy, breathable daily wear kurti."
        }
    },
    {
        "id": 151,
        "name": "Heather Grey Pullover Hoodie",
        "price": 1699.00,
        "description": "Cozy fleece-lined heather grey pullover hoodie with kangaroo pocket.",
        "category": "Clothing",
        "quantity": 50,
        "retailer_id": retailer.id,
        "tags": ["hoodie", "fleece", "grey", "winter", "casual"],
        "other_info": {
            "material": "Cotton Fleece",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/B6B6B4/333?text=Grey+Hoodie",
            "aiReviewSummary": "Warm interior fleece without feeling overly bulky."
        }
    },
    {
        "id": 161,
        "name": "Black Bomber Jacket",
        "price": 2899.00,
        "description": "Lightweight matte black bomber jacket with ribbed cuffs and zip front.",
        "category": "Clothing",
        "quantity": 28,
        "retailer_id": retailer.id,
        "tags": ["jacket", "bomber", "black", "outerwear"],
        "other_info": {
            "material": "Nylon Twill",
            "care": "Machine wash gentle",
            "origin": "China",
            "imageUrl": "https://placehold.co/400x400/222222/fff?text=Bomber+Jacket",
            "aiReviewSummary": "Clean evening layering piece with modern fit."
        }
    },
    {
        "id": 171,
        "name": "Terracotta Linen Midi Dress",
        "price": 2099.00,
        "description": "A-line terracotta midi dress with tie waist and breathable weave.",
        "category": "Clothing",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["dress", "women", "terracotta", "midi", "casual"],
        "other_info": {
            "material": "Linen Viscose Blend",
            "care": "Hand wash or gentle machine wash",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/E2725B/fff?text=Terracotta+Dress",
            "aiReviewSummary": "Flattering waist tie and great warm-weather comfort."
        }
    },
    {
        "id": 181,
        "name": "Navy Blazer",
        "price": 3999.00,
        "description": "Structured navy single-breasted blazer for formal meetings and events.",
        "category": "Clothing",
        "quantity": 25,
        "retailer_id": retailer.id,
        "tags": ["blazer", "formal", "navy", "office", "outerwear"],
        "other_info": {
            "material": "Polyester Viscose Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/0A192F/fff?text=Navy+Blazer",
            "aiReviewSummary": "Sharp shoulder tailoring and wrinkle resistance."
        }
    },
    {
        "id": 191,
        "name": "Maroon Silk Blend Kurta Set",
        "price": 2699.00,
        "description": "Festive maroon kurta paired with matching straight trousers and woven dupatta.",
        "category": "Clothing",
        "quantity": 30,
        "retailer_id": retailer.id,
        "tags": ["kurta-set", "ethnic", "festive", "maroon", "traditional"],
        "other_info": {
            "material": "Silk Blend",
            "care": "Dry clean only",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/800000/fff?text=Maroon+Kurta+Set",
            "aiReviewSummary": "Rich festive sheen and comfortable fit for celebrations."
        }
    },
    {
        "id": 201,
        "name": "Charcoal Joggers",
        "price": 1499.00,
        "description": "Tapered charcoal joggers with drawstring waist and zippered pockets.",
        "category": "Clothing",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["joggers", "trackpants", "charcoal", "lounge", "fitness"],
        "other_info": {
            "material": "French Terry Cotton",
            "care": "Machine wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/4A4E69/fff?text=Charcoal+Joggers",
            "aiReviewSummary": "Soft terry fabric that works for travel and workouts."
        }
    },
    {
        "id": 211,
        "name": "Classic White Low-Top Sneakers",
        "price": 2799.00,
        "description": "Minimalist white low-top sneakers with cushioned insole for daily wear.",
        "category": "Shoes",
        "quantity": 55,
        "retailer_id": retailer.id,
        "tags": ["shoes", "sneakers", "white", "casual", "footwear"],
        "other_info": {
            "material": "Synthetic Leather & Rubber",
            "care": "Wipe clean with mild soap and damp cloth",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/FFFFFF/222?text=White+Sneakers",
            "aiReviewSummary": "Clean everyday look that pairs with jeans, chinos, or dresses."
        }
    },
    {
        "id": 221,
        "name": "Tan Suede Chelsea Boots",
        "price": 3699.00,
        "description": "Ankle-high tan suede chelsea boots with elastic side panels and pull tabs.",
        "category": "Shoes",
        "quantity": 25,
        "retailer_id": retailer.id,
        "tags": ["shoes", "boots", "chelsea", "tan", "suede"],
        "other_info": {
            "material": "Suede Leather & TPR Sole",
            "care": "Brush gently with suede brush, avoid heavy rain",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/D2B48C/222?text=Chelsea+Boots",
            "aiReviewSummary": "Smart-casual silhouette with easy slip-on comfort."
        }
    },
    {
        "id": 231,
        "name": "Black Trail Running Shoes",
        "price": 4299.00,
        "description": "Rugged black trail shoes with high-grip lugged outsole and breathable upper.",
        "category": "Shoes",
        "quantity": 32,
        "retailer_id": retailer.id,
        "tags": ["shoes", "running", "trail", "black", "sports"],
        "other_info": {
            "material": "Ripstop Mesh & Rubber",
            "care": "Brush off mud and air dry away from heat",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/1F2421/fff?text=Trail+Shoes",
            "aiReviewSummary": "Strong traction on uneven paths and long walks."
        }
    },
    {
        "id": 241,
        "name": "Nude Block Heel Sandals",
        "price": 1999.00,
        "description": "Versatile nude block heel sandals with ankle strap for office or evening wear.",
        "category": "Shoes",
        "quantity": 40,
        "retailer_id": retailer.id,
        "tags": ["shoes", "heels", "sandals", "women", "nude"],
        "other_info": {
            "material": " Faux Leather & Resin Sole",
            "care": "Wipe with soft dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/E5C1A1/333?text=Block+Heels",
            "aiReviewSummary": "Steady block heel makes them comfortable for hours."
        }
    },
    {
        "id": 261,
        "name": "Slip-On Canvas Espadrilles",
        "price": 1399.00,
        "description": "Breathable navy canvas slip-on shoes with jute-wrapped midsole for casual days.",
        "category": "Shoes",
        "quantity": 48,
        "retailer_id": retailer.id,
        "tags": ["shoes", "slip-on", "canvas", "casual", "navy"],
        "other_info": {
            "material": "Cotton Canvas & Jute/Rubber",
            "care": "Spot clean with damp cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/2B4C7E/fff?text=Canvas+SlipOns",
            "aiReviewSummary": "Light and breezy for warm days and vacations."
        }
    },
    {
        "id": 271,
        "name": "Brown Leather Oxford Shoes",
        "price": 3499.00,
        "description": "Classic lace-up brown leather oxfords for formal office wear and weddings.",
        "category": "Shoes",
        "quantity": 22,
        "retailer_id": retailer.id,
        "tags": ["shoes", "formal", "oxfords", "brown", "leather"],
        "other_info": {
            "material": "Genuine Leather",
            "care": "Polish regularly and wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6F4E37/fff?text=Leather+Oxfords",
            "aiReviewSummary": "Polished classic finish with supportive footbed."
        }
    },
    {
        "id": 281,
        "name": "Burgundy Crossbody Sling Bag",
        "price": 1599.00,
        "description": "Compact burgundy crossbody bag with adjustable strap and zip closure.",
        "category": "Accessories",
        "quantity": 52,
        "retailer_id": retailer.id,
        "tags": ["bag", "sling", "crossbody", "burgundy", "accessories"],
        "other_info": {
            "material": "Vegan Leather",
            "care": "Wipe with damp cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/6D2E46/fff?text=Sling+Bag",
            "aiReviewSummary": "Hands-free size that fits phone, wallet, and keys easily."
        }
    },
    {
        "id": 291,
        "name": "Tortoiseshell Polarized Sunglasses",
        "price": 1299.00,
        "description": "UV400 polarized sunglasses with tortoiseshell frame for bright outdoor days.",
        "category": "Accessories",
        "quantity": 70,
        "retailer_id": retailer.id,
        "tags": ["sunglasses", "eyewear", "accessories", "uv400"],
        "other_info": {
            "material": "Acetate Frame & Polycarbonate Lens",
            "care": "Clean with microfiber cloth and store in case",
            "origin": "China",
            "imageUrl": "https://placehold.co/400x400/7C4700/fff?text=Sunglasses",
            "aiReviewSummary": "Cuts glare well while driving or outdoors."
        }
    },
    {
        "id": 302,
        "name": "Reversible Black & Tan Leather Belt",
        "price": 1199.00,
        "description": "Two-tone reversible leather belt with rotating brushed metal buckle.",
        "category": "Accessories",
        "quantity": 60,
        "retailer_id": retailer.id,
        "tags": ["belt", "leather", "accessories", "formal", "casual"],
        "other_info": {
            "material": "Genuine Leather",
            "care": "Wipe with dry cloth",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/3D2B1F/fff?text=Leather+Belt",
            "aiReviewSummary": "Practical reversible design that matches black or brown shoes."
        }
    },
    {
        "id": 321,
        "name": "Canvas Laptop Tote Bag",
        "price": 2299.00,
        "description": "Structured canvas tote bag with padded laptop sleeve and bottle holder.",
        "category": "Accessories",
        "quantity": 38,
        "retailer_id": retailer.id,
        "tags": ["bag", "tote", "laptop", "office", "accessories"],
        "other_info": {
            "material": "Heavy Canvas & Faux Leather Trim",
            "care": "Spot clean with mild detergent",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/5C6B73/fff?text=Laptop+Tote",
            "aiReviewSummary": "Roomy work bag that fits a 15-inch laptop comfortably."
        }
    },
    {
        "id": 322,
        "name": "Minimalist Silver Analog Watch",
        "price": 2999.00,
        "description": "Clean silver-dial analog wristwatch with stainless steel mesh strap.",
        "category": "Accessories",
        "quantity": 34,
        "retailer_id": retailer.id,
        "tags": ["watch", "accessories", "silver", "minimalist"],
        "other_info": {
            "material": "Stainless Steel & Mineral Glass",
            "care": "Wipe with soft dry cloth, avoid harsh chemicals",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/C0C0C0/222?text=Silver+Watch",
            "aiReviewSummary": "Sleek dial and easy-to-adjust mesh strap."
        }
    },
    {
        "id": 330,
        "name": "Gold-Plated Hoop Earrings",
        "price": 849.00,
        "description": "Lightweight gold-plated textured hoop earrings for everyday or party wear.",
        "category": "Accessories",
        "quantity": 80,
        "retailer_id": retailer.id,
        "tags": ["earrings", "jewelry", "accessories", "gold"],
        "other_info": {
            "material": "Brass with 18k Gold Plating",
            "care": "Keep away from perfume and moisture, store dry",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/D4AF37/222?text=Gold+Hoops",
            "aiReviewSummary": "Light on the ears with a warm finish."
        }
    },
    {
        "id": 340,
        "name": "Water-Resistant Commuter Backpack",
        "price": 2599.00,
        "description": "Everyday commuter backpack with padded shoulder straps and organized pockets.",
        "category": "Accessories",
        "quantity": 42,
        "retailer_id": retailer.id,
        "tags": ["bag", "backpack", "commuter", "accessories", "travel"],
        "other_info": {
            "material": "Water-Resistant Ripstop Polyester",
            "care": "Wipe with damp cloth",
            "origin": "Vietnam",
            "imageUrl": "https://placehold.co/400x400/2B2D42/fff?text=Backpack",
            "aiReviewSummary": "Comfortable straps and good pocket layout for daily commute."
        }
    },
    {
        "id": 350,
        "name": "Soft Pashmina Style Scarf",
        "price": 1099.00,
        "description": "Warm and lightweight shawl scarf in soft blush tone with fringed edges.",
        "category": "Accessories",
        "quantity": 45,
        "retailer_id": retailer.id,
        "tags": ["scarf", "shawl", "accessories", "winter", "blush"],
        "other_info": {
            "material": "Acrylic Viscose Blend",
            "care": "Gentle hand wash cold",
            "origin": "India",
            "imageUrl": "https://placehold.co/400x400/F4C2C2/333?text=Soft+Scarf",
            "aiReviewSummary": "Soft drape that adds warmth without heavy weight."
        }
    }
]
        
        for product_data in products:
            product = Product(**product_data)
            db.add(product)
        
        db.commit()
        print(f"✅ Successfully added {len(products)} products to the database!")
        print("\n📦 Products added:")
        for p in products:
            print(f"  - ID {p['id']}: {p['name']} (₹{p['price']})")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error adding products: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    add_sample_products()
