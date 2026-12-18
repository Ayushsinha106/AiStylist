from sqlalchemy import Column, Integer, String, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.database.connection import Base

class UserRole(enum.Enum):
    customer = "customer"
    retailer = "retailer"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    # username = Column(String(150), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(SAEnum(UserRole), nullable=False, default=UserRole.customer)
    created_at = Column(DateTime, default=datetime.utcnow)

    # One-to-one profiles
    customer_profile = relationship("CustomerProfile", uselist=False, back_populates="user", cascade="all, delete-orphan")
    retailer_profile = relationship("RetailerProfile", uselist=False, back_populates="user", cascade="all, delete-orphan")

    # One-to-many products (for retailers)
    products = relationship("Product", back_populates="retailer", cascade="all, delete-orphan")
    
    # Add relationships for Orders, Reviews, and ChatHistory
    orders = relationship("Order", back_populates="customer", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="customer", cascade="all, delete-orphan")
    chat_history = relationship("ChatHistory", uselist=False, back_populates="user", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    addresses = relationship("CustomerAddress", back_populates="user", cascade="all, delete-orphan")