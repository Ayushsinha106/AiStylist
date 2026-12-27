from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.routers.auth import auth_router
from app.routers.ai_agent import ai_router
from app.routers.products import products_router
from app.database.connection import Base, engine
from app.routers.customer import customer_router
from app.routers.retailer import retailer_router
from app.routers import reviews as review_router
from app.routers.orders import order_router, cart_router, address_router
from app.routers import viton_simple
from pathlib import Path
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Import all models to ensure they're registered with SQLAlchemy
from app.models.user import User
from app.models.product import Product
from app.models.price_history import PriceHistory
from app.models.review import Review
from app.models.order import Order
from app.models.cart import CartItem
from app.models.customer_profile import CustomerProfile
from app.models.retailer_profile import RetailerProfile
from app.models.customer_address import CustomerAddress
from app.models.chat_history import ChatHistory

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Stylist Backend")

# Configure CORS - MUST be before mounting static files
ALLOWED_ORIGINS = [
    "https://ai-stylist-mauve.vercel.app",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Mount static files directory
static_dir = Path(__file__).parent / "static"
static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

app.include_router(auth_router)
app.include_router(ai_router)
app.include_router(products_router)
app.include_router(customer_router)
app.include_router(retailer_router)
app.include_router(review_router.router)
app.include_router(order_router)
app.include_router(cart_router)
app.include_router(address_router)
app.include_router(viton_simple.router)
