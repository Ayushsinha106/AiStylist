from pydantic import BaseModel, Field, validator
from typing import List, Optional
from datetime import datetime

# Cart Schemas
class CartItemCreate(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product_name: str
    product_price: float
    product_image_url: str
    
    class Config:
        from_attributes = True

# Order Schemas
class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int
    price: float
    name: str
    imageUrl: str

class OrderCreate(BaseModel):
    fullName: str
    email: str
    phone: str
    address: str
    city: str
    zipCode: str
    paymentMethod: str
    items: List[OrderItemCreate]
    total: float

class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    price_at_purchase: float
    product_name: str
    product_image_url: str
    
    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    orderId: str
    status: str
    total: float
    orderDate: datetime
    processingDate: Optional[datetime] = None
    transitDate: Optional[datetime] = None
    deliveryDate: Optional[datetime] = None
    deliveredDate: Optional[datetime] = None
    items: List[OrderItemOut]
    customerInfo: dict
    paymentMethod: str
    
    class Config:
        from_attributes = True

# Order Status Update Schema
class OrderStatusUpdate(BaseModel):
    status: str
    
    @validator('status')
    def validate_status(cls, v):
        allowed_statuses = ['in_transit', 'out_for_delivery', 'delivered']
        if v not in allowed_statuses:
            raise ValueError(f'Status must be one of: {", ".join(allowed_statuses)}')
        return v

# Address Schemas
class AddressCreate(BaseModel):
    label: str
    address: str
    city: str
    zipCode: str

class AddressOut(BaseModel):
    id: int
    label: str
    address: str
    city: str
    zipCode: str = Field(alias='zip_code')  # Map database field to frontend field
    is_default: int
    
    class Config:
        from_attributes = True
        populate_by_name = True  # Allow both zipCode and zip_code
