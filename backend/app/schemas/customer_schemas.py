from pydantic import BaseModel, Field
from typing import Optional

# This is the "base" schema with all the profile fields
# It will be used for both creating/updating and reading
class CustomerProfileBase(BaseModel):
    name: Optional[str] = None
    age: Optional[str] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    zipCode: Optional[str] = Field(None, alias='zip_code')
    height: Optional[float] = None
    bust: Optional[float] = None
    waist: Optional[float] = None
    hips: Optional[float] = None
    inseam: Optional[float] = None
    shoulder_width: Optional[float] = None

    class Config:
        # This tells Pydantic to read data even if it's
        # a SQLAlchemy model (e.g., profile.name)
        from_attributes = True
        populate_by_name = True

# This is the schema for data we RECEIVE from the user
# (e.g., in a PUT request)
class CustomerProfileUpdate(CustomerProfileBase):
    pass

# This is the schema for data we SEND back to the user
# (e.g., in a GET request)
class CustomerProfileOut(CustomerProfileBase):
    user_id: str