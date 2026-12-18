from sqlalchemy import Column, String, Float, ForeignKey, Integer, Text
from app.database.connection import Base
from sqlalchemy.orm import relationship

class RetailerProfile(Base):
    __tablename__ = "retailer_profile"

    # Use Integer primary key to match the User model
    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True, unique=True, nullable=False)
    
    store_name = Column(String(255), nullable=True)
    phone = Column(String(50), nullable=True)
    address = Column(Text, nullable=True)

    # Relationship back to the User
    user = relationship("User", back_populates="retailer_profile")