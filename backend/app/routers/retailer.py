from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User
from app.models.retailer_profile import RetailerProfile
from app.schemas.retailer_schemas import RetailerProfileOut, RetailerProfileUpdate, RetailerProfileBase
from app.utils.security import get_current_retailer

retailer_router = APIRouter(prefix="/retailer", tags=["Retailer"])

@retailer_router.get("/profile", response_model=RetailerProfileOut,description = "Retrieves and displays the retailer's profile information after successful authentication",
                      responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_retailer_profile(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_retailer)
):

    profile = db.query(RetailerProfile).filter(RetailerProfile.user_id == current_user.id).first()
    
    if not profile:
        raise HTTPException(status_code=404, detail="Retailer profile not found")
        
    base_data = RetailerProfileBase.model_validate(profile)


    return RetailerProfileOut(
        **base_data.model_dump(),
        user_id=current_user.id,
        email=current_user.email,
        role=current_user.role
    )

@retailer_router.put("/profile", response_model=RetailerProfileOut,description = "Updates the retailers profile details with the information provided in the request",
                     responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def update_retailer_profile(
    profile_data: RetailerProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_retailer)
):
    """
    Updates the profile for the currently authenticated retailer.
    """
    profile = db.query(RetailerProfile).filter(RetailerProfile.user_id == current_user.id).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Retailer profile not found")

    # Update the profile object
    update_data = profile_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(profile, key, value)

    db.commit()
    db.refresh(profile)

    # --- THIS IS THE FIX (Applied here too) ---
    # 1. Validate the newly updated 'profile' part
    base_data = RetailerProfileBase.model_validate(profile)

    # 2. Combine data for the response
    return RetailerProfileOut(
        **base_data.model_dump(),
        user_id=current_user.id,
        email=current_user.email,
        role=current_user.role
    )

