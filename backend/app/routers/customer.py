from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.customer_profile import CustomerProfile
from app.schemas.customer_schemas import CustomerProfileOut, CustomerProfileUpdate
from app.utils.security import get_current_customer

# Create a new router with a prefix for all customer routes
customer_router = APIRouter(prefix="/customer", tags=["Customer"])


@customer_router.get("/profile", response_model=CustomerProfileOut,description = "Retrieves and displays the customers profile information after successful authentication",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_customer_profile(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_customer)
):
    """
    Fetches the profile for the currently authenticated customer.
    The user is identified by the JWT token.
    """
    profile = db.query(CustomerProfile).filter(CustomerProfile.user_id == current_user.id).first()
    
    if not profile:
        # This should not happen if your register logic is correct
        raise HTTPException(status_code=404, detail="Customer profile not found")
        
    return profile


@customer_router.put("/profile", response_model=CustomerProfileOut,description = "Updates the user’s profile details with the information provided in the request",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def update_customer_profile(
    profile_data: CustomerProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """
    Updates the profile for the currently authenticated customer.
    The user is identified by the JWT token.
    """
    profile = db.query(CustomerProfile).filter(CustomerProfile.user_id == current_user.id).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Customer profile not found")

    # Update the profile object with data from the request
    # .model_dump(exclude_unset=True, by_alias=True) ensures field aliases are used
    update_data = profile_data.model_dump(exclude_unset=True, by_alias=True)
    for key, value in update_data.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)
    return profile