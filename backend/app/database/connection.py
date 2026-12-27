import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Load backend/.env if present (does not override already-exported env vars)
load_dotenv()

# ---------------------------------------------------------
# Database URL Configuration
# ---------------------------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL is not set. Export it in your shell or add it to backend/.env "
        "(e.g., postgresql+psycopg://...sslmode=require)."
    )

# SQLAlchemy 2.x + psycopg3 driver prefix
if DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

# ---------------------------------------------------------
# SQLAlchemy Engine and Session setup
# ---------------------------------------------------------
is_sqlite = DATABASE_URL.startswith("sqlite")
engine_kwargs = {"pool_pre_ping": True}
if is_sqlite:
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_kwargs)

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