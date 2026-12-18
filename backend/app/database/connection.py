from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# ---------------------------------------------------------
# Database URL Configuration
# ---------------------------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./ai_stylist.db")  # fallback to SQLite for local testing

# ---------------------------------------------------------
# SQLAlchemy Engine and Session setup
# ---------------------------------------------------------
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# ---------------------------------------------------------
# Base class for models
# ---------------------------------------------------------
Base = declarative_base()


# ---------------------------------------------------------
# Dependency for FastAPI routes
# ---------------------------------------------------------
def get_db():
    """Yield a database session to be used in routes/services."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
