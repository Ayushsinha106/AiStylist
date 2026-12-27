from sqlalchemy import Column, String, Float, ForeignKey, String, Integer
from sqlalchemy.dialects.postgresql import UUID
from app.database.connection import Base
from app.models.user import User
from sqlalchemy.orm import relationship

class CustomerProfile(Base):
    __tablename__ = "customer_profile"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True, unique=True, nullable=False)
    name = Column(String, nullable=True)
    age = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    zip_code = Column(String, nullable=True)
    height = Column(Float, nullable=True)
    bust = Column(Float, nullable=True)
    waist = Column(Float, nullable=True)
    hips = Column(Float, nullable=True)
    inseam = Column(Float, nullable=True)
    shoulder_width = Column(Float, nullable=True)
    user = relationship("User", back_populates="customer_profile")