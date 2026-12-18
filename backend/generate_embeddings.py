"""
Script to generate embeddings for all products in the database
Run this after updating products or on initial setup
"""
import sys
import os

# Add the parent directory to path so we can import app modules
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import get_db
from app.models.product import Product
# Import all related models to ensure relationships are registered
from app.models.price_history import PriceHistory
from app.models.review import Review
from app.models.user import User
from app.agents.vector_store import add_product_to_vectorstore
import json

def generate_embeddings():
    """Generate embeddings for all products in the database"""
    print("=" * 80)
    print("🚀 PRODUCT EMBEDDINGS GENERATOR")
    print("=" * 80)
    print()
    
    # Get database session
    db = next(get_db())
    
    try:
        # Fetch all products
        products = db.query(Product).all()
        total = len(products)
        
        print(f"📦 Found {total} products in database")
        print()
        
        if total == 0:
            print("⚠️  No products found. Please add products first.")
            return
        
        print("🔄 Generating embeddings...")
        print()
        
        success_count = 0
        error_count = 0
        
        for i, product in enumerate(products, 1):
            try:
                # Create description for embedding
                description = f"{product.name}. {product.description or ''}"
                
                # Prepare metadata
                metadata = {
                    "product_id": product.id,
                    "name": product.name,
                    "category": product.category or "Uncategorized",
                    "price": float(product.price),
                    "quantity": product.quantity or 0,
                    "retailer_id": product.retailer_id
                }
                
                # Add other_info if available
                if product.other_info:
                    try:
                        if isinstance(product.other_info, str):
                            other_info = json.loads(product.other_info)
                        else:
                            other_info = product.other_info
                        metadata["other_info"] = other_info
                    except:
                        pass
                
                # Add to vector store
                add_product_to_vectorstore(
                    product_id=str(product.id),
                    description=description,
                    metadata=metadata
                )
                
                success_count += 1
                print(f"   ✓ [{i}/{total}] {product.name[:60]}")
                
            except Exception as e:
                error_count += 1
                print(f"   ✗ [{i}/{total}] Error: {product.name[:40]} - {str(e)}")
        
        print()
        print("=" * 80)
        print("✅ EMBEDDING GENERATION COMPLETE")
        print("=" * 80)
        print(f"   Success: {success_count}")
        print(f"   Errors:  {error_count}")
        print(f"   Total:   {total}")
        print()
        
        if success_count > 0:
            print("🎉 Product embeddings are ready for AI search!")
        else:
            print("⚠️  No embeddings were generated. Check for errors above.")
        
    except Exception as e:
        print(f"❌ Fatal error: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        db.close()

if __name__ == "__main__":
    print()
    generate_embeddings()
    print()
