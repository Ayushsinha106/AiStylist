from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from app.database.connection import get_db
from app.models.user import User
from app.models.cart import CartItem
from app.models.order import Order, OrderItem, OrderStatus
from app.models.customer_address import CustomerAddress
from app.models.product import Product
from app.schemas.order_schemas import (
    CartItemCreate, CartItemOut, OrderCreate, OrderOut, AddressCreate, AddressOut, OrderStatusUpdate
)
from app.utils.security import get_current_customer
from app.utils.security import get_current_retailer

order_router = APIRouter(prefix="/orders", tags=["Orders"])
cart_router = APIRouter(prefix="/cart", tags=["Cart"])
address_router = APIRouter(prefix="/addresses", tags=["Addresses"])


# ---------------- GET RETAILER ORDERS (Corrected) ----------------
@order_router.get("/retailer", response_model=List[OrderOut])
def get_retailer_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):
    try:
        print(f"\n=== FETCHING ORDERS FOR RETAILER: {current_user.id} ({current_user.email}) ===")
        
        # Get all order items that contain products from this retailer
        items = db.query(OrderItem).join(Product).filter(Product.retailer_id == current_user.id).all()
        print(f"Found {len(items)} order items for this retailer")
        
        if items:
            for item in items[:3]:  # Show first 3 for debugging
                print(f"  - OrderItem ID: {item.id}, Product ID: {item.product_id}, Order ID: {item.order_id}")
        
        # Get unique Order IDs from those items
        order_ids = {item.order_id for item in items}
        print(f"Unique order IDs: {order_ids}")
        
        # Fetch the full orders
        if not order_ids:
            print("No orders found, returning empty list")
            return []
        
        orders = db.query(Order).filter(Order.id.in_(order_ids)).order_by(Order.created_at.desc()).all()
        print(f"Found {len(orders)} complete orders")
        
        # Create a set of order item IDs that belong to this retailer for quick lookup
        retailer_item_ids = {item.id for item in items}
        
        # Construct the response
        result = []
        for order in orders:
            order_items_data = []
            retailer_total = 0
            
            # Filter items that belong to this retailer
            for item in order.items:
                if item.id in retailer_item_ids:
                    # Use stored product info from order item (historical data)
                    order_items_data.append({
                        "id": item.id,
                        "product_id": item.product_id,
                        "quantity": item.quantity,
                        "price_at_purchase": item.price_at_purchase,
                        "product_name": item.product_name or "Unknown Product",
                        "product_image_url": item.product_image_url or ""
                    })
                    retailer_total += item.quantity * item.price_at_purchase
            
            # Only add the order if it has items from this retailer
            if order_items_data:
                result.append({
                    "id": order.id,
                    "orderId": order.order_id,
                    "status": order.status.value,
                    "total": retailer_total,  # Show only the total for this retailer's products
                    "orderDate": order.order_date,
                    "processingDate": order.processing_date,
                    "transitDate": order.transit_date,
                    "deliveryDate": order.delivery_date,
                    "deliveredDate": order.delivered_date,
                    "items": order_items_data,
                    "customerInfo": {
                        "fullName": order.full_name,
                        "email": order.email,
                        "phone": order.phone,
                        "address": order.address,
                        "city": order.city,
                        "zipCode": order.zip_code
                    },
                    "paymentMethod": order.payment_method
                })
        
        print(f"✓ Returning {len(result)} orders for retailer (Total revenue: Rs.{sum(r['total'] for r in result):.2f})")
        return result
    
    except Exception as e:
        print(f"❌ ERROR in get_retailer_orders: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to fetch orders: {str(e)}")


# ---------------- UPDATE ORDER STATUS (Retailer Only) ----------------
@order_router.put("/{order_id}/status", response_model=OrderOut)
def update_order_status(
    order_id: int,
    status_update: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):
    """Update order status - retailers can only update orders containing their products"""
    try:
        print(f"\n=== UPDATING ORDER STATUS: Order {order_id} to {status_update.status} ===")
        
        # Fetch the order
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Verify retailer owns products in this order
        order_items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
        retailer_product_ids = [p.id for p in db.query(Product).filter(Product.retailer_id == current_user.id).all()]
        
        has_retailer_product = any(item.product_id in retailer_product_ids for item in order_items)
        if not has_retailer_product:
            raise HTTPException(status_code=403, detail="You can only update orders containing your products")
        
        # Define allowed status transitions
        status_progression = {
            'processing': ['in_transit'],
            'in_transit': ['out_for_delivery'],
            'out_for_delivery': ['delivered'],
            'delivered': [],  # Terminal state
            'cancelled': []   # Terminal state
        }
        
        current_status = order.status.value if hasattr(order.status, 'value') else order.status
        # Normalize to lowercase and replace spaces with underscores
        current_status_lower = current_status.lower().replace(' ', '_')
        new_status = status_update.status
        
        # Validate status transition
        if new_status not in status_progression.get(current_status_lower, []):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status transition from '{current_status}' to '{new_status}'. Allowed: {status_progression.get(current_status_lower, [])}"
            )
        
        # Update status and timestamp
        order.status = OrderStatus[new_status]
        current_time = datetime.utcnow()
        
        if new_status == 'in_transit':
            order.transit_date = current_time
        elif new_status == 'out_for_delivery':
            order.delivery_date = current_time
        elif new_status == 'delivered':
            order.delivered_date = current_time
        
        db.commit()
        db.refresh(order)
        
        print(f"✓ Order {order_id} status updated to {new_status}")
        
        # Return formatted order
        order_items_out = []
        for item in order_items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            order_items_out.append({
                "id": item.id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price_at_purchase": item.price_at_purchase,
                "product_name": item.product_name,
                "product_image_url": item.product_image_url
            })
        
        return {
            "id": order.id,
            "orderId": order.order_id,
            "status": order.status.value,
            "total": order.total_amount,
            "orderDate": order.order_date,
            "processingDate": order.processing_date,
            "transitDate": order.transit_date,
            "deliveryDate": order.delivery_date,
            "deliveredDate": order.delivered_date,
            "items": order_items_out,
            "customerInfo": {
                "fullName": order.full_name,
                "name": order.full_name,
                "email": order.email,
                "phone": order.phone,
                "address": order.address,
                "city": order.city,
                "zipCode": order.zip_code
            },
            "paymentMethod": order.payment_method
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ ERROR in update_order_status: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update order status: {str(e)}")


# ========== CART ENDPOINTS ==========
@cart_router.get("/", response_model=List[CartItemOut])
def get_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Get all cart items for the current user"""
    cart_items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    
    result = []
    for item in cart_items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            result.append({
                "id": item.id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "product_name": product.name,
                "product_price": product.price,
                "product_image_url": product.other_info.get("imageUrl", "") if product.other_info else ""
            })
    
    return result

@cart_router.post("/", response_model=CartItemOut)
def add_to_cart(
    cart_item: CartItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Add item to cart"""
    # Check if item already exists in cart
    existing_item = db.query(CartItem).filter(
        CartItem.user_id == current_user.id,
        CartItem.product_id == cart_item.product_id
    ).first()
    
    if existing_item:
        # Update quantity
        existing_item.quantity += cart_item.quantity
        existing_item.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing_item)
        cart_item_out = existing_item
    else:
        # Create new cart item
        new_item = CartItem(
            user_id=current_user.id,
            product_id=cart_item.product_id,
            quantity=cart_item.quantity
        )
        db.add(new_item)
        db.commit()
        db.refresh(new_item)
        cart_item_out = new_item
    
    # Get product info
    product = db.query(Product).filter(Product.id == cart_item_out.product_id).first()
    
    return {
        "id": cart_item_out.id,
        "product_id": cart_item_out.product_id,
        "quantity": cart_item_out.quantity,
        "product_name": product.name,
        "product_price": product.price,
        "product_image_url": product.other_info.get("imageUrl", "") if product.other_info else ""
    }

@cart_router.put("/{cart_item_id}")
def update_cart_quantity(
    cart_item_id: int,
    quantity: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Update cart item quantity"""
    cart_item = db.query(CartItem).filter(
        CartItem.id == cart_item_id,
        CartItem.user_id == current_user.id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    if quantity <= 0:
        db.delete(cart_item)
    else:
        cart_item.quantity = quantity
        cart_item.updated_at = datetime.utcnow()
    
    db.commit()
    return {"message": "Cart updated successfully"}

@cart_router.delete("/{cart_item_id}")
def remove_from_cart(
    cart_item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Remove item from cart"""
    cart_item = db.query(CartItem).filter(
        CartItem.id == cart_item_id,
        CartItem.user_id == current_user.id
    ).first()
    
    if not cart_item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    db.delete(cart_item)
    db.commit()
    return {"message": "Item removed from cart"}

@cart_router.delete("/")
def clear_cart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Clear all cart items"""
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return {"message": "Cart cleared successfully"}

# ========== ORDER ENDPOINTS ==========

@order_router.get("/", response_model=List[OrderOut])
def get_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Get all orders for the current user"""
    orders = db.query(Order).filter(Order.customer_id == current_user.id).order_by(Order.created_at.desc()).all()
    
    result = []
    for order in orders:
        order_items = []
        for item in order.items:
            order_items.append({
                "id": item.id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price_at_purchase": item.price_at_purchase,
                "product_name": item.product_name,
                "product_image_url": item.product_image_url
            })
        
        result.append({
            "id": order.id,
            "orderId": order.order_id,
            "status": order.status.value,
            "total": order.total_amount,
            "orderDate": order.order_date,
            "processingDate": order.processing_date,
            "transitDate": order.transit_date,
            "deliveryDate": order.delivery_date,
            "deliveredDate": order.delivered_date,
            "items": order_items,
            "customerInfo": {
                "fullName": order.full_name,
                "email": order.email,
                "phone": order.phone,
                "address": order.address,
                "city": order.city,
                "zipCode": order.zip_code
            },
            "paymentMethod": order.payment_method
        })
    
    return result

@order_router.post("/", response_model=OrderOut)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Create a new order"""
    try:
        print(f"\n=== CREATING ORDER ===")
        print(f"Customer: {current_user.email} (ID: {current_user.id})")
        print(f"Items in order: {len(order_data.items)}")
        
        # Validate order has items
        if not order_data.items or len(order_data.items) == 0:
            raise HTTPException(status_code=400, detail="Order must contain at least one item")
        
        # Generate order ID
        order_id = f"ORD{int(datetime.utcnow().timestamp() * 1000)}"
        
        # Use timezone-aware datetime in UTC
        from datetime import timezone
        now = datetime.now(timezone.utc)
        
        # Validate stock availability and update inventory
        for item in order_data.items:
            if item.quantity <= 0:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid quantity for product ID {item.product_id}: {item.quantity}"
                )
            
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if not product:
                raise HTTPException(
                    status_code=404, 
                    detail=f"Product with ID {item.product_id} not found"
                )
            
            if product.quantity < item.quantity:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Insufficient stock for {product.name}. Available: {product.quantity}, Requested: {item.quantity}"
                )
            
            # Deduct inventory
            product.quantity -= item.quantity
            print(f"  ✓ {product.name}: Stock {product.quantity + item.quantity} -> {product.quantity}")
        
        # Create order
        new_order = Order(
            order_id=order_id,
            customer_id=current_user.id,
            total_amount=order_data.total,
            status=OrderStatus.processing,
            full_name=order_data.fullName,
            email=order_data.email,
            phone=order_data.phone,
            address=order_data.address,
            city=order_data.city,
            zip_code=order_data.zipCode,
            payment_method=order_data.paymentMethod,
            order_date=now,
            processing_date=now + timedelta(hours=2),
            transit_date=now + timedelta(days=1),
            delivery_date=now + timedelta(days=3)
        )
        
        db.add(new_order)
        db.flush()  # Get the order ID
        
        # Create order items
        for item in order_data.items:
            order_item = OrderItem(
                order_id=new_order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                price_at_purchase=item.price,
                product_name=item.name,
                product_image_url=item.imageUrl
            )
            db.add(order_item)
            
            # Get product to log retailer info
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                print(f"OrderItem created: Product '{product.name}' (ID: {product.id}) belongs to Retailer ID: {product.retailer_id}")
        
        # Clear cart
        db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
        
        db.commit()
        db.refresh(new_order)
        
        print(f"✓ Order {order_id} created successfully with {len(new_order.items)} items")
        print(f"  Customer: {new_order.full_name} (ID: {current_user.id})")
        print(f"  Total: Rs.{new_order.total_amount}")
        
        # Format response
        order_items = []
        for item in new_order.items:
            order_items.append({
                "id": item.id,
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price_at_purchase": item.price_at_purchase,
                "product_name": item.product_name,
                "product_image_url": item.product_image_url
            })
        
        return {
            "id": new_order.id,
            "orderId": new_order.order_id,
            "status": new_order.status.value,
            "total": new_order.total_amount,
            "orderDate": new_order.order_date,
            "processingDate": new_order.processing_date,
            "transitDate": new_order.transit_date,
            "deliveryDate": new_order.delivery_date,
            "deliveredDate": new_order.delivered_date,
            "items": order_items,
            "customerInfo": {
                "fullName": new_order.full_name,
                "email": new_order.email,
                "phone": new_order.phone,
                "address": new_order.address,
                "city": new_order.city,
                "zipCode": new_order.zip_code
            },
            "paymentMethod": new_order.payment_method
        }
    
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"❌ ERROR creating order: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")

# ========== ADDRESS ENDPOINTS ==========

@address_router.get("/", response_model=List[AddressOut])
def get_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Get all saved addresses for the current user"""
    addresses = db.query(CustomerAddress).filter(CustomerAddress.user_id == current_user.id).all()
    return addresses

@address_router.post("/", response_model=AddressOut)
def create_address(
    address: AddressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Save a new address"""
    # Check if this is the first address
    existing_count = db.query(CustomerAddress).filter(CustomerAddress.user_id == current_user.id).count()
    is_default = 1 if existing_count == 0 else 0
    
    new_address = CustomerAddress(
        user_id=current_user.id,
        label=address.label,
        address=address.address,
        city=address.city,
        zip_code=address.zipCode,
        is_default=is_default
    )
    
    db.add(new_address)
    db.commit()
    db.refresh(new_address)
    return new_address

@address_router.delete("/{address_id}")
def delete_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """Delete a saved address"""
    address = db.query(CustomerAddress).filter(
        CustomerAddress.id == address_id,
        CustomerAddress.user_id == current_user.id
    ).first()
    
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    
    db.delete(address)
    db.commit()
    return {"message": "Address deleted successfully"}
