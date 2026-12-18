from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.product import Product
from app.models.price_history import PriceHistory
from app.models.user import User
from app.schemas.product_schemas import ProductCreate, ProductUpdate, ProductOut
from app.utils.security import get_current_retailer
from typing import List
from app.agents.vector_store import add_product_to_vectorstore, update_product_in_vectorstore, delete_product_from_vectorstore

products_router = APIRouter(prefix="/products", tags=["Products"])


# ---------------- CREATE PRODUCT (Retailer Only) ----------------
@products_router.post("/", response_model=ProductOut, status_code=status.HTTP_201_CREATED,description = "Creates a new product entry in the catalog with the provided product details.",
                      responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def create_product(
    data: ProductCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_retailer)
):
    
    new_product = Product(
        retailer_id=current_user.id,
        name=data.name,
        description=data.description,
        price=data.price,
        quantity=data.quantity,       
        category=data.category,     
        tags=data.tags,             
        other_info=data.other_info  
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    # Record initial price in price history
    initial_price = PriceHistory(
        product_id=new_product.id,
        price=new_product.price
    )
    db.add(initial_price)
    db.commit()

    # Add the Create Product to the Vector Store
    try:
        product_text = f"""
        Name: {new_product.name}
        Description: {new_product.description or ""}
        Category: {new_product.category or ""}
        Price: {new_product.price}
        Quantity: {new_product.quantity}
        Tags: {new_product.tags or ""}
        Other Info: {new_product.other_info or ""}
        """

        add_product_to_vectorstore(
            product_id=str(new_product.id),
            description=product_text,
            metadata={
                "name": new_product.name,
                "description": new_product.description,
                "price": new_product.price,
                "quantity": new_product.quantity,
                "category": new_product.category,
                "tags": new_product.tags,
                "other_info": new_product.other_info,
                "retailer_id": new_product.retailer_id,
                "product_id": new_product.id
            }
        )
        print(f"✅ Product {new_product.id} added to vector store successfully")
    except Exception as e:
        print(f"⚠️ Warning: Failed to add product to vector store: {e}")
        # Don't fail the product creation if embedding fails

    return new_product


# ---------------- GET ALL PRODUCTS (Public) ----------------
@products_router.get("/", response_model=List[ProductOut],description = "Retrieves a list of all available products from the catalog",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_all_products(db: Session = Depends(get_db)):
    return db.query(Product).all()

# ---------------- SEARCH PRODUCTS (Public) ----------------
# IMPORTANT: This must come BEFORE /{product_id} route to avoid conflict
@products_router.get("/search", response_model=List[ProductOut], description="Search products by name, description, category, or tags")
def search_products(
    q: str = "",
    category: str = None,
    min_price: float = None,
    max_price: float = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    
    # Search in name, category, and tags
    if q:
        search_term = q.lower().strip()
        # Normalize search term: remove hyphens and spaces for fuzzy matching
        search_normalized = search_term.replace('-', '').replace(' ', '')
        
        # Get all products and filter in Python for JSON tag matching
        all_products = query.all()
        filtered_products = []
        
        for product in all_products:
            matched = False
            
            # Check name - use word boundary matching with normalization
            if product.name:
                name_lower = product.name.lower()
                name_normalized = name_lower.replace('-', '').replace(' ', '')
                name_words = name_lower.split()
                
                # Check exact word match or normalized match
                if (search_term in name_words or 
                    search_term == name_lower or 
                    search_normalized in name_normalized):
                    filtered_products.append(product)
                    matched = True
            
            if matched:
                continue
            
            # Check category - exact word match with normalization
            if product.category:
                category_lower = product.category.lower()
                category_normalized = category_lower.replace('-', '').replace(' ', '')
                category_words = category_lower.split()
                
                if (search_term in category_words or 
                    search_term == category_lower or 
                    search_normalized in category_normalized):
                    filtered_products.append(product)
                    matched = True
            
            if matched:
                continue
            
            # Check tags (JSON array) - exact match with normalization
            if product.tags:
                if isinstance(product.tags, list):
                    for tag in product.tags:
                        if isinstance(tag, str):
                            tag_lower = tag.lower()
                            tag_normalized = tag_lower.replace('-', '').replace(' ', '')
                            if (search_term == tag_lower or 
                                search_normalized == tag_normalized):
                                filtered_products.append(product)
                                break
        
        # Apply additional filters on the filtered results
        result = filtered_products
        
        # Filter by category if specified
        if category:
            result = [p for p in result if p.category and category.lower() in p.category.lower()]
        
        # Filter by price range
        if min_price is not None:
            result = [p for p in result if p.price >= min_price]
        if max_price is not None:
            result = [p for p in result if p.price <= max_price]
        
        return result
    
    # If no search query but filters are provided
    if category or min_price is not None or max_price is not None:
        if category:
            query = query.filter(Product.category.ilike(f"%{category}%"))
        
        # Filter by price range
        if min_price is not None:
            query = query.filter(Product.price >= min_price)
        if max_price is not None:
            query = query.filter(Product.price <= max_price)
        
        return query.all()
    
    # Return empty list if no search query or filters
    return []

# ---------------- GET RETAILER'S PRODUCTS (Retailer Only) ----------------
@products_router.get("/my", response_model=List[ProductOut], description="Retrieves all products belonging to the logged-in retailer.")
def get_my_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):
    # This filters products where the retailer_id matches the logged-in user's ID
    return db.query(Product).filter(Product.retailer_id == current_user.id).all()

# ---------------- GET PRODUCT BY ID (Public) ----------------
# IMPORTANT: This must come AFTER /search and /my routes
@products_router.get("/{product_id}", response_model=ProductOut,description = "Fetches and displays the details of a specific product using its unique ID.",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ---------------- UPDATE PRODUCT (Retailer Only) ----------------
@products_router.put("/{product_id}", response_model=ProductOut,description = "Updates the details of an existing product based on the provided product ID.",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def update_product(
    product_id: int,
    data: ProductUpdate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):

    product = db.query(Product).filter(Product.id == product_id).first()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if product.retailer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this product")

    # Track price changes for price history
    old_price = product.price
    
    update_data = data.model_dump(exclude_unset=True) 
    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    
    # If price changed, add to price history
    if 'price' in update_data and old_price != product.price:
        price_change = PriceHistory(
            product_id=product.id,
            price=product.price
        )
        db.add(price_change)
        db.commit()
    
    # Update the product in the vector store
    try:
        product_text = f"""
        Name: {product.name}
        Description: {product.description or ""}
        Category: {product.category or ""}
        Price: {product.price}
        Quantity: {product.quantity}
        Tags: {product.tags or ""}
        Other Info: {product.other_info or ""}
        """
        
        update_product_in_vectorstore(
            product_id=str(product.id),
            description=product_text,
            metadata={
                "name": product.name,
                "description": product.description,
                "price": product.price,
                "quantity": product.quantity,
                "category": product.category,
                "tags": product.tags,
                "other_info": product.other_info,
                "retailer_id": product.retailer_id,
                "product_id": product.id
            }
        )
        print(f"✅ Product {product.id} updated in vector store successfully")
    except Exception as e:
        print(f"⚠️ Warning: Failed to update product in vector store: {e}")
    
    return product


# ---------------- DELETE PRODUCT (Retailer Only) ----------------
@products_router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT,description = "Removes a specific product from the catalog using its product ID.",
                        responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):

    product = db.query(Product).filter(Product.id == product_id).first()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product.retailer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this product")

    # Delete from vector store first
    try:
        delete_product_from_vectorstore(str(product_id))
        print(f"✅ Product {product_id} deleted from vector store successfully")
    except Exception as e:
        print(f"⚠️ Warning: Failed to delete product from vector store: {e}")
    
    db.delete(product)
    db.commit()
    return


# ---------------- QUICK EDIT PRICE & QUANTITY (Retailer Only) ----------------
@products_router.patch("/{product_id}/quick-edit", response_model=ProductOut)
def quick_edit_product(
    product_id: int,
    price: float = None,
    quantity: int = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):
    """Quick edit for price and quantity only"""
    product = db.query(Product).filter(Product.id == product_id).first()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    if product.retailer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this product")

    # Track price changes
    old_price = product.price
    
    if price is not None:
        product.price = price
    if quantity is not None:
        product.quantity = quantity

    db.commit()
    db.refresh(product)
    
    # If price changed, add to price history
    if price is not None and old_price != price:
        price_change = PriceHistory(
            product_id=product.id,
            price=price
        )
        db.add(price_change)
        db.commit()
    
    # Update vector store
    try:
        product_text = f"""
        Name: {product.name}
        Description: {product.description or ""}
        Category: {product.category or ""}
        Price: {product.price}
        Quantity: {product.quantity}
        Tags: {product.tags or ""}
        Other Info: {product.other_info or ""}
        """
        
        update_product_in_vectorstore(
            product_id=str(product.id),
            description=product_text,
            metadata={
                "name": product.name,
                "description": product.description,
                "price": product.price,
                "quantity": product.quantity,
                "category": product.category,
                "tags": product.tags,
                "other_info": product.other_info,
                "retailer_id": product.retailer_id,
                "product_id": product.id
            }
        )
    except Exception as e:
        print(f"⚠️ Warning: Failed to update product in vector store: {e}")
    
    return product


# ---------------- GET PRICE HISTORY ----------------
@products_router.get("/{product_id}/price-history")
def get_price_history(product_id: int, db: Session = Depends(get_db)):
    """Get price history for a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    price_history = db.query(PriceHistory).filter(
        PriceHistory.product_id == product_id
    ).order_by(PriceHistory.changed_at).all()
    
    return [
        {
            "price": ph.price,
            "changed_at": ph.changed_at.isoformat()
        }
        for ph in price_history
    ]
