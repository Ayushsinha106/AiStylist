from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.connection import Base
import enum

class OrderStatus(enum.Enum):
    processing = "Processing"
    in_transit = "In Transit"
    out_for_delivery = "Out for Delivery"
    delivered = "Delivered"
    cancelled = "Cancelled"

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(String, unique=True, nullable=False, index=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    total_amount = Column(Float, nullable=False)
    status = Column(SAEnum(OrderStatus), nullable=False, default=OrderStatus.processing)
    
    # Customer info
    full_name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    
    # Shipping address
    address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    zip_code = Column(String, nullable=False)
    
    # Payment info
    payment_method = Column(String, nullable=False)
    
    # Timestamps
    order_date = Column(DateTime, default=datetime.utcnow)
    processing_date = Column(DateTime, nullable=True)
    transit_date = Column(DateTime, nullable=True)
    delivery_date = Column(DateTime, nullable=True)
    delivered_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship to the Customer (User)
    customer = relationship("User", back_populates="orders")
    
    # Relationship to the items in this order
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    price_at_purchase = Column(Float, nullable=False)
    
    # Store product info at time of purchase for historical record
    product_name = Column(String, nullable=True)
    product_image_url = Column(String, nullable=True)

    # Relationship back to the Order
    order = relationship("Order", back_populates="items")
    
    # Relationship to the Product
    product = relationship("Product")