# review_routes.py
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.review import Review
from app.database.connection import get_db
from pydantic import BaseModel
from uuid import uuid4
from dotenv import load_dotenv
import os

# Load variables from .env
load_dotenv()

# Optional Groq import
try:
    from langchain_groq import ChatGroq
    from langchain_core.messages import SystemMessage, HumanMessage
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False
    print("WARNING: langchain_groq not available. Review sentiment analysis will be limited.")

# ----------------------
# Router
# ----------------------
router = APIRouter(prefix="/reviews", tags=["reviews"])


# ----------------------
# Pydantic Schemas
# ----------------------
# This is the request schema for creating a new review.
# product_id, user_id, rating → required fields.
# comment → optional (None if not provided).
# BaseModel automatically validates incoming JSON.
class ReviewCreate(BaseModel):
    product_id: int
    customer_id: int
    rating: int
    review_text: str | None = None


class ReviewUpdate(BaseModel):
    rating: int | None = None
    review_text: str | None = None


# This is the response schema for sending a review back to the client.
# id → database-generated primary key.
# created_at → timestamp for when the review was created.
# orm_mode = True → allows Pydantic to read SQLAlchemy objects directly (db_review) instead of requiring a dict.
class ReviewResponse(BaseModel):
    id: int
    product_id: int
    customer_id: int
    rating: int
    review_text: str | None
    created_at: datetime | None

    class Config:
        orm_mode = True


# ----------------------
# CRUD Endpoints
# ----------------------
# Create a review


@router.post("/", response_model=ReviewResponse,description = "Allows users to submit a review for a product by providing rating and feedback.",
             responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def create_review(review: ReviewCreate, db: Session = Depends(get_db)):
    # Check if this user already reviewed this product
    existing_review = (
        db.query(Review)
        .filter(
            Review.product_id == review.product_id,
            Review.customer_id == review.customer_id,
        )
        .first()
    )

    if existing_review:
        raise HTTPException(
            status_code=400, detail="User has already reviewed this product"
        )

    # Create new review (SQLAlchemy will auto-generate the integer `id`)
    db_review = Review(
        product_id=review.product_id,
        customer_id=review.customer_id,
        rating=review.rating,
        review_text=review.review_text,
        created_at=datetime.utcnow(),  # optional, if your model requires it
    )

    db.add(db_review)
    db.commit()
    db.refresh(db_review)  # refresh to get the generated `id`

    return db_review


# Get all reviews
@router.get("/", response_model=list[ReviewResponse],description = "Retrieves all submitted reviews and displays them to the user.",
            responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_reviews(db: Session = Depends(get_db)):
    return db.query(Review).all()


# Get review by ID
@router.get("/{review_id}", response_model=ReviewResponse,description = "Fetches the details of a specific review using its unique ID.",responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_review(review_id: str, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review


# Update a review
@router.put("/{review_id}", response_model=ReviewResponse,description = "Updates an existing review with the new rating or feedback provided by the user.",
            responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def update_review(review_id: str, updated: ReviewUpdate, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    for key, value in updated.dict().items():
        setattr(review, key, value)

    db.commit()
    db.refresh(review)
    return review


# Get reviews by product ID
@router.get("/product/{product_id}", response_model=list[ReviewResponse],description = "Retrieves all reviews submitted for a specific product using its product ID.",
            responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def get_reviews_by_product(product_id: str, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.product_id == product_id).all()
    if not reviews:
        raise HTTPException(status_code=404, detail="No reviews found for this product")
    return reviews


# Check if customer has reviewed a product
@router.get("/check/{product_id}/{customer_id}", description = "Checks if a customer has already reviewed a specific product.",
            responses={
        200: {"description": "Returns review status."},
        404: {"description": "No review found."},
        500: {"description": "Internal server error."}
    })
def check_customer_review(product_id: int, customer_id: int, db: Session = Depends(get_db)):
    review = db.query(Review).filter(
        Review.product_id == product_id,
        Review.customer_id == customer_id
    ).first()
    
    if review:
        return {"has_reviewed": True, "review_id": review.id}
    return {"has_reviewed": False}


# Delete a review
@router.delete("/{review_id}",description = "Deletes a specific review from the system using its unique ID.",
               responses={
        200: {"description": "Login successful. Returns an access token."},
        400: {"description": "Invalid input data or missing fields."},
        401: {"description": "Invalid email or password."},
        404: {"description": "User not found."},
        500: {"description": "Internal server error."}
    })
def delete_review(review_id: str, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    db.delete(review)
    db.commit()
    return {"message": f"Review {review_id} deleted successfully"}


# Initialize Groq client
groq_llm = None
if GROQ_AVAILABLE:
    api_key = os.getenv("GROQ_API_KEY")
    if api_key:
        try:
            groq_llm = ChatGroq(
                model="llama-3.1-8b-instant",
                temperature=0.3,
                groq_api_key=api_key
            )
            print("✓ Groq AI initialized for review summaries")
        except Exception as e:
            print(f"⚠️ Failed to initialize Groq: {e}")
    else:
        print("⚠️ GROQ_API_KEY not found for review summaries")


# ----------------------
# Review Summary Endpoint using Groq
# ----------------------
@router.get("/summary/{product_id}",description = "Generates an AI-powered summary of all reviews for a specific product using Groq AI.",
            responses={
        200: {"description": "Success. Returns AI-generated review summary."},
        404: {"description": "No reviews found for this product."},
        500: {"description": "Internal server error."}
    })
def get_review_summary(product_id: int, db: Session = Depends(get_db)):
    """Generate AI-powered summary of product reviews"""
    
    # Check if Groq is available
    if not GROQ_AVAILABLE or not groq_llm:
        print("⚠️ Groq not available for review summary")
        return {
            "product_id": str(product_id),
            "review_count": 0,
            "summary": "AI summary is currently unavailable. Please configure GROQ_API_KEY in your environment."
        }
    
    # Fetch all reviews for the product
    reviews = db.query(Review).filter(Review.product_id == product_id).all()
    
    if not reviews:
        return {
            "product_id": str(product_id),
            "review_count": 0,
            "summary": "No reviews available yet for this product."
        }

    # Combine all review texts with ratings
    review_texts = []
    total_rating = 0
    for r in reviews:
        if r.review_text:
            review_texts.append(f"Rating {r.rating}/5: {r.review_text}")
        total_rating += r.rating
    
    avg_rating = total_rating / len(reviews) if reviews else 0
    combined_reviews = "\n".join(review_texts) if review_texts else "No detailed reviews provided."

    # Prepare messages for Groq
    system_prompt = (
        "You are a helpful product review analyst. "
        "Summarize the following product reviews in 2-3 clear sentences. "
        "Highlight the overall sentiment, key positives, and any negatives mentioned. "
        "Be concise and balanced in your summary."
    )
    user_content = f"Average Rating: {avg_rating:.1f}/5\n\nReviews:\n{combined_reviews}"

    # Generate summary using Groq
    try:
        messages = [
            SystemMessage(content=system_prompt),
            HumanMessage(content=user_content)
        ]
        response = groq_llm.invoke(messages)
        summary = response.content
        
        print(f"✓ Generated AI summary for product {product_id}")
        
    except Exception as e:
        print(f"❌ Groq Error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "product_id": str(product_id),
            "review_count": len(reviews),
            "average_rating": round(avg_rating, 1),
            "summary": f"Unable to generate AI summary at this time. Based on {len(reviews)} reviews with average rating of {avg_rating:.1f}/5."
        }

    return {
        "product_id": str(product_id),
        "review_count": len(reviews),
        "average_rating": round(avg_rating, 1),
        "summary": summary
    }
