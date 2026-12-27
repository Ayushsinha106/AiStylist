from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User, UserRole
from app.models.customer_profile import CustomerProfile
from app.models.retailer_profile import RetailerProfile
from app.schemas.auth_schemas import RegisterSchema, LoginSchema, TokenResponse
from app.utils.security import hash_password, verify_password, create_access_token

auth_router = APIRouter(prefix="/auth", tags=["Auth"])

@auth_router.post("/register", response_model=TokenResponse,description=" Allows new users to create an account by submitting their basic details",
                  responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def register(data: RegisterSchema, db: Session = Depends(get_db)):

    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.email,
        hashed_password=hash_password(data.password),
        role=UserRole(data.role)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    if data.role.value == UserRole.customer.value:
        profile = CustomerProfile(user_id=user.id)
        db.add(profile)
        db.commit()

    if data.role.value == UserRole.retailer.value:
        retailer_profile = RetailerProfile(user_id=user.id)
        db.add(retailer_profile)
        db.commit()

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return TokenResponse(access_token=token)

@auth_router.post("/login", response_model=TokenResponse,description = "Allows existing users to access their account by verifying their login credentials",
responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def login(data: LoginSchema, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": str(user.id), "role": user.role.value})
    return TokenResponse(access_token=token)

@auth_router.get("/cron", description="Endpoint to trigger a cron job for scheduled tasks",
responses={
        200: {"description": "Cron job executed successfully."},
        500: {"description": "Internal server error."}
    })
def cron():
    return "Cron job executed successfully"