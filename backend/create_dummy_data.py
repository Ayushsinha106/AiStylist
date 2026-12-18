"""
Dummy Data Generator for Demo Purpose
Creates 1 retailer with products across 5 different categories (16 products total, including Libas kurti for Virtual Try-On)
"""

import sys
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from sqlalchemy.orm import Session
from app.database.connection import engine, Base, SessionLocal
from app.models.user import User, UserRole
from app.models.retailer_profile import RetailerProfile
from app.models.product import Product
from app.models.price_history import PriceHistory
from app.utils.security import hash_password

# Import all models to ensure SQLAlchemy knows about all relationships
import app.models

def create_dummy_data():
    """Generate dummy data for demo purposes"""
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    
    # Create a database session
    db: Session = SessionLocal()
    
    try:
        # Check if retailer already exists
        existing_retailer = db.query(User).filter(
            User.email == "fashionhub@demo.com"
        ).first()
        
        if existing_retailer:
            print("Dummy data already exists. Clearing old data...")
            # Delete existing products for this retailer
            db.query(Product).filter(Product.retailer_id == existing_retailer.id).delete()
            db.commit()
            retailer_user = existing_retailer
        else:
            # Create Retailer User
            print("Creating retailer user...")
            retailer_user = User(
                email="fashionhub@demo.com",
                hashed_password=hash_password("retailer123"),
                role=UserRole.retailer
            )
            db.add(retailer_user)
            db.commit()
            db.refresh(retailer_user)
            
            # Create Retailer Profile
            print("Creating retailer profile...")
            retailer_profile = RetailerProfile(
                user_id=retailer_user.id,
                store_name="Fashion Hub",
                phone="+1-555-0100",
                address="123 Fashion Street, Style City, SC 12345"
            )
            db.add(retailer_profile)
            db.commit()
        
        print(f"Retailer created with ID: {retailer_user.id}")
        print(f"Login credentials: fashionhub@demo.com / retailer123")
        
        # Define 5 categories with 3 products each
        categories = {
            "Tops": [
                {
                    "name": "Libas Women Purple Printed Kurti",
                    "description": "Purple printed kurti with breathable rayon fabric. Suitable for both office and casual wear.",
                    "price": 1199.00,
                    "quantity": 50,
                    "tags": ["kurti", "ethnic", "women", "casual", "office"],
                    "other_info": {
                        "material": "Rayon",
                        "care": "Machine washable",
                        "fit": "Regular",
                        "imageUrl": "http://localhost:8000/api/viton/test-cloth/11028_00"
                    }
                },
                {
                    "name": "Classic White Cotton T-Shirt",
                    "description": "Premium quality 100% cotton t-shirt. Soft, breathable, and perfect for everyday wear. Available in all sizes.",
                    "price": 29.99,
                    "quantity": 150,
                    "tags": ["casual", "cotton", "summer", "unisex"],
                    "other_info": {"material": "100% Cotton", "care": "Machine washable", "fit": "Regular"}
                },
                {
                    "name": "Striped Long Sleeve Shirt",
                    "description": "Elegant striped shirt with a modern fit. Perfect for both casual and semi-formal occasions.",
                    "price": 49.99,
                    "quantity": 80,
                    "tags": ["formal", "casual", "stripes", "long-sleeve"],
                    "other_info": {"material": "Cotton Blend", "care": "Dry clean recommended", "fit": "Slim"}
                },
                {
                    "name": "Floral Summer Blouse",
                    "description": "Light and breezy floral blouse perfect for summer days. Features a flattering V-neck and flutter sleeves.",
                    "price": 44.99,
                    "quantity": 95,
                    "tags": ["summer", "floral", "women", "casual"],
                    "other_info": {"material": "Chiffon", "care": "Hand wash", "fit": "Regular"}
                }
            ],
            "Bottoms": [
                {
                    "name": "Classic Blue Denim Jeans",
                    "description": "Timeless straight-fit jeans in classic blue wash. Durable and comfortable for all-day wear.",
                    "price": 69.99,
                    "quantity": 120,
                    "tags": ["denim", "jeans", "casual", "unisex"],
                    "other_info": {"material": "98% Cotton, 2% Elastane", "care": "Machine washable", "fit": "Straight"}
                },
                {
                    "name": "Black Skinny Jeans",
                    "description": "Sleek black skinny jeans with stretch for comfort. Versatile enough for any occasion.",
                    "price": 59.99,
                    "quantity": 100,
                    "tags": ["jeans", "skinny", "black", "stretch"],
                    "other_info": {"material": "Cotton Blend with Elastane", "care": "Machine washable", "fit": "Skinny"}
                },
                {
                    "name": "Khaki Chino Pants",
                    "description": "Smart casual chino pants in khaki. Perfect for office wear or weekend outings.",
                    "price": 54.99,
                    "quantity": 85,
                    "tags": ["chino", "casual", "khaki", "smart-casual"],
                    "other_info": {"material": "Cotton Twill", "care": "Machine washable", "fit": "Tapered"}
                }
            ],
            "Dresses": [
                {
                    "name": "Little Black Dress",
                    "description": "Elegant little black dress suitable for any evening event. Classic silhouette with modern details.",
                    "price": 89.99,
                    "quantity": 60,
                    "tags": ["dress", "black", "evening", "women", "formal"],
                    "other_info": {"material": "Polyester Blend", "care": "Dry clean only", "fit": "A-line"}
                },
                {
                    "name": "Flowy Maxi Dress",
                    "description": "Beautiful flowy maxi dress with a bohemian vibe. Perfect for summer events and beach vacations.",
                    "price": 79.99,
                    "quantity": 70,
                    "tags": ["maxi", "summer", "bohemian", "women", "casual"],
                    "other_info": {"material": "Rayon", "care": "Hand wash", "fit": "Flowy"}
                },
                {
                    "name": "Midi Wrap Dress",
                    "description": "Versatile wrap dress in midi length. Flattering fit with adjustable waist tie.",
                    "price": 74.99,
                    "quantity": 75,
                    "tags": ["wrap", "midi", "women", "versatile"],
                    "other_info": {"material": "Jersey Knit", "care": "Machine washable", "fit": "Wrap"}
                }
            ],
            "Outerwear": [
                {
                    "name": "Denim Jacket",
                    "description": "Classic denim jacket that never goes out of style. Perfect layering piece for any season.",
                    "price": 89.99,
                    "quantity": 90,
                    "tags": ["jacket", "denim", "casual", "unisex", "layering"],
                    "other_info": {"material": "100% Cotton Denim", "care": "Machine washable", "fit": "Regular"}
                },
                {
                    "name": "Leather Biker Jacket",
                    "description": "Edgy leather biker jacket with asymmetric zipper. Add instant cool to any outfit.",
                    "price": 199.99,
                    "quantity": 45,
                    "tags": ["leather", "jacket", "biker", "edgy", "unisex"],
                    "other_info": {"material": "Genuine Leather", "care": "Professional cleaning", "fit": "Regular"}
                },
                {
                    "name": "Lightweight Windbreaker",
                    "description": "Practical windbreaker jacket perfect for outdoor activities. Water-resistant and packable.",
                    "price": 64.99,
                    "quantity": 110,
                    "tags": ["windbreaker", "outdoor", "sports", "water-resistant"],
                    "other_info": {"material": "Nylon", "care": "Machine washable", "fit": "Regular"}
                }
            ],
            "Accessories": [
                {
                    "name": "Leather Crossbody Bag",
                    "description": "Stylish leather crossbody bag with adjustable strap. Perfect size for essentials.",
                    "price": 79.99,
                    "quantity": 65,
                    "tags": ["bag", "leather", "crossbody", "accessories"],
                    "other_info": {"material": "Genuine Leather", "care": "Wipe clean", "dimensions": "9x7x3 inches"}
                },
                {
                    "name": "Wool Knit Scarf",
                    "description": "Cozy wool knit scarf in neutral tones. Perfect for staying warm in style.",
                    "price": 34.99,
                    "quantity": 130,
                    "tags": ["scarf", "wool", "winter", "accessories"],
                    "other_info": {"material": "100% Wool", "care": "Hand wash cold", "dimensions": "70x12 inches"}
                },
                {
                    "name": "Classic Leather Belt",
                    "description": "Timeless leather belt with silver buckle. Essential accessory for any wardrobe.",
                    "price": 39.99,
                    "quantity": 100,
                    "tags": ["belt", "leather", "classic", "accessories", "unisex"],
                    "other_info": {"material": "Genuine Leather", "care": "Wipe clean", "width": "1.5 inches"}
                }
            ]
        }
        
        # Create products for each category
        print("\nCreating products...")
        total_products = 0
        
        for category, products_list in categories.items():
            print(f"\nCategory: {category}")
            for product_data in products_list:
                product = Product(
                    name=product_data["name"],
                    description=product_data["description"],
                    price=product_data["price"],
                    quantity=product_data["quantity"],
                    category=category,
                    tags=product_data["tags"],
                    other_info=product_data["other_info"],
                    retailer_id=retailer_user.id
                )
                db.add(product)
                total_products += 1
                print(f"  - {product_data['name']} (${product_data['price']})")
        
        db.commit()
        
        print(f"\n{'='*60}")
        print(f"✓ Successfully created {total_products} products across 5 categories!")
        print(f"{'='*60}")
        print(f"\nRetailer Login Credentials:")
        print(f"  Email: fashionhub@demo.com")
        print(f"  Password: retailer123")
        print(f"\nCategories:")
        for category, products_list in categories.items():
            print(f"  - {category}: {len(products_list)} products")
        print(f"\nAll products are linked to retailer ID: {retailer_user.id}")
        print(f"{'='*60}")
        
    except Exception as e:
        print(f"Error creating dummy data: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("Starting dummy data generation for demo...")
    print("="*60)
    create_dummy_data()
    print("\nDummy data generation complete!")
