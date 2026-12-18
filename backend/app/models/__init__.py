"""
This file imports all models into the 'app.models' package.
This ensures that SQLAlchemy's Base metadata knows about all
models and can correctly build all relationships.
"""
from .user import User, UserRole
from .customer_profile import CustomerProfile
from .retailer_profile import RetailerProfile
from .product import Product
from .order import Order, OrderItem, OrderStatus
from .review import Review
from .chat_history import ChatHistory
from .cart import CartItem
from .customer_address import CustomerAddress

__all__ = [
    "User", "UserRole",
    "CustomerProfile",
    "RetailerProfile",
    "Product",
    "Order", "OrderItem", "OrderStatus",
    "Review",
    "ChatHistory",
    "CartItem",
    "CustomerAddress"
]