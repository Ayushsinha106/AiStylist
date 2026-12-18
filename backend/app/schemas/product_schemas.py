from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    quantity: Optional[int] = 0
    category: Optional[str] = None
    tags: Optional[List[str]] = []
    other_info: Optional[Dict[str, Any]] = {}

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    quantity: Optional[int] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    other_info: Optional[Dict[str, Any]] = None

class ProductOut(ProductBase):
    id: int
    retailer_id: int

    class Config:
        from_attributes = True 