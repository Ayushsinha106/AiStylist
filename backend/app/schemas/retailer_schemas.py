from pydantic import BaseModel, EmailStr
from typing import Optional
from app.schemas.auth_schemas import Role

# Base schema for retailer profile fields
class RetailerProfileBase(BaseModel):
    store_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

    class Config:
        from_attributes = True

# Schema for UPDATING profile data
class RetailerProfileUpdate(RetailerProfileBase):
    pass 

# Schema for RETURNING profile data
class RetailerProfileOut(RetailerProfileBase):
    user_id: int
    email: EmailStr
    role: Role