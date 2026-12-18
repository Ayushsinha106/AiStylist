import os
import json
import re
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Dict, Any

# --- DATABASE & MODELS ---
from app.database.connection import get_db
from app.utils.security import get_current_retailer
from app.models.chat_history import ChatHistory, ChatSession
from app.models.customer_profile import CustomerProfile
from app.models.product import Product
from app.models.order import OrderItem
from app.models.review import Review

# --- GROQ & LANGCHAIN IMPORTS ---
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from dotenv import load_dotenv

# --- AGENT IMPORTS ---
from app.agents.agent_runner import run_ai_agent

# Load environment variables
load_dotenv()

# Initialize Router
ai_router = APIRouter(prefix="/agent", tags=["AI Agent"])

# --- CONFIGURATION ---
# Initialize Groq Model with error handling
llm = None
try:
    groq_api_key = os.getenv("GROQ_API_KEY")
    if groq_api_key:
        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            temperature=0.3, 
            max_tokens=1024,
            groq_api_key=groq_api_key
        )
    else:
        print("WARNING: GROQ_API_KEY not found in environment. AI features will be disabled.")
except Exception as e:
    print(f"WARNING: Could not initialize Groq: {e}. AI features will be disabled.")

# ---------------------------------------------------------
# ENDPOINT 1: CHAT WITH AGENT (Uses Groq Llama 3)
# ---------------------------------------------------------
@ai_router.post("/chat", 
    description="Processes user messages and returns AI-generated stylist responses",
    responses={
        200: {"description": "Success. Returns AI response."},
        400: {"description": "Missing query."},
        500: {"description": "Internal server error."}
    }
)
def chat_with_agent(payload: dict, db: Session = Depends(get_db)):
    """Enhanced chat endpoint with smart product recommendations on every query"""
    query = payload.get("query", "").strip()
    chat_history_raw = payload.get("chat_history", [])
    user_id = payload.get("user_id")
    
    # 0. Check if AI is available
    if llm is None:
        return {
            "error": "AI Service Unavailable",
            "response": "AI features are currently disabled. Please configure GROQ_API_KEY in your environment.",
            "products": []
        }
    
    # 1. Validation
    if not query:
        return {"error": "Missing query", "response": "Please ask me something!", "products": []}

    # 2. Build Customer Context
    customer_context = None
    if user_id:
        try:
            profile = db.query(CustomerProfile).filter(CustomerProfile.user_id == user_id).first()
            if profile:
                customer_context = {
                    "name": profile.name,
                    "age": profile.age,
                    "gender": profile.gender,
                    "height": profile.height,
                    "bust": profile.bust,
                    "waist": profile.waist,
                    "hips": profile.hips
                }
        except Exception as e:
            print(f"Error fetching profile: {e}")

    # 3. Run AI Agent with Product Search
    try:
        # Use the agent runner which includes product search and recommendations
        response_text = run_ai_agent(
            query=query,
            chat_history=chat_history_raw,
            customer_context=customer_context
        )
        
        # Extract product IDs from response
        product_ids = []
        if "Product IDs:" in response_text:
            # Extract the IDs line
            ids_line = response_text.split("Product IDs:")[-1].strip()
            # Parse comma-separated IDs
            product_ids = [pid.strip() for pid in ids_line.split(",") if pid.strip()]
        
        # Fetch actual product details
        products = []
        if product_ids:
            try:
                # Convert string IDs to integers and fetch products
                int_ids = [int(pid) for pid in product_ids if pid.isdigit()]
                if int_ids:
                    product_objs = db.query(Product).filter(Product.id.in_(int_ids)).all()
                    
                    # Create products list maintaining the order from product_ids
                    product_map = {p.id: p for p in product_objs}
                    for pid in int_ids:
                        if pid in product_map:
                            p = product_map[pid]
                            products.append({
                                "id": p.id,
                                "name": p.name,
                                "price": float(p.price),
                                "description": p.description,
                                "imageUrl": f"/static/{p.id}.jpg" if p.other_info and p.other_info.get('imageUrl') else f"/static/{p.id}.jpg",
                                "category": p.category,
                                "quantity": p.quantity,
                                "retailerId": p.retailer_id
                            })
            except Exception as e:
                print(f"Error fetching products: {e}")
        
        # If no products found but query seems product-related, fetch general recommendations
        if not products:
            product_keywords = ['show', 'find', 'need', 'want', 'looking', 'search', 'recommend', 
                              'suggest', 'buy', 'purchase', 'shirt', 'shoe', 'dress', 'pants', 
                              'jeans', 'jacket', 'bag', 'watch', 'product']
            
            is_product_query = any(keyword in query.lower() for keyword in product_keywords)
            
            if is_product_query:
                # Fetch top 5 products based on customer profile
                try:
                    product_query = db.query(Product).filter(Product.quantity > 0)
                    
                    # Gender-based filtering
                    if customer_context and customer_context.get('gender'):
                        gender = customer_context['gender'].lower()
                        # Try to match gender in product metadata or category
                        product_query = product_query.filter(
                            or_(
                                Product.other_info.contains(gender),
                                Product.category.contains(gender.capitalize())
                            )
                        )
                    
                    # Get random selection for variety
                    product_objs = product_query.order_by(Product.id.desc()).limit(5).all()
                    
                    products = [
                        {
                            "id": p.id,
                            "name": p.name,
                            "price": float(p.price),
                            "description": p.description,
                            "imageUrl": f"/static/{p.id}.jpg" if p.other_info and p.other_info.get('imageUrl') else f"/static/{p.id}.jpg",
                            "category": p.category,
                            "quantity": p.quantity,
                            "retailerId": p.retailer_id
                        }
                        for p in product_objs
                    ]
                    
                    if products:
                        print(f"✨ Added {len(products)} smart recommendations based on profile")
                except Exception as e:
                    print(f"Error fetching smart recommendations: {e}")
        
        response_content = response_text
        
    except Exception as e:
        print(f"Agent Error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "error": "AI Service Failed",
            "response": "I'm having trouble processing your request. Please try again!",
            "products": []
        }

    # 4. Save Chat History
    if user_id:
        try:
            updated_history = chat_history_raw + [
                {"role": "user", "content": query},
                {"role": "assistant", "content": response_content}
            ]
            
            # Limit history to prevent database bloat (Keep last 50)
            if len(updated_history) > 50:
                updated_history = updated_history[-50:]
            
            chat_record = db.query(ChatHistory).filter(ChatHistory.user_id == user_id).first()
            if chat_record:
                chat_record.history = updated_history
            else:
                chat_record = ChatHistory(user_id=user_id, history=updated_history)
                db.add(chat_record)
            
            db.commit()
        except Exception as e:
            print(f"Error saving chat history: {e}")
            db.rollback()

    return {
        "response": response_content,
        "products": products,
        "product_count": len(products)
    }


# ---------------------------------------------------------
# ENDPOINT 2: RETAILER INSIGHTS (Uses Groq JSON Mode)
# ---------------------------------------------------------
@ai_router.post("/retailer-insights", description="Generates strategic insights for the retailer using AI")
def generate_retailer_insights(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_retailer)
):
    # 0. Check if AI is available
    if llm is None:
        return {
            "error": "AI Service Unavailable",
            "best_performing": "N/A",
            "worst_performing": "N/A",
            "ai_insight": "AI features are currently disabled. Please configure GROQ_API_KEY.",
            "market_gaps": []
        }
    
    # 1. Fetch Retailer's Products
    products = db.query(Product).filter(Product.retailer_id == current_user.id).all()
    if not products:
        return {"error": "No products found."}
    
    product_ids = [p.id for p in products]
    product_names = {p.id: p.name for p in products}

    # 2. Fetch Sales & Reviews
    sales = db.query(OrderItem).filter(OrderItem.product_id.in_(product_ids)).all()
    reviews = db.query(Review).filter(Review.product_id.in_(product_ids)).all()

    # 3. Aggregate Data
    sales_summary = {} 
    for sale in sales:
        p_name = product_names.get(sale.product_id, "Unknown")
        sales_summary[p_name] = sales_summary.get(p_name, 0) + sale.quantity

    review_summary = {}
    for r in reviews:
        p_name = product_names.get(r.product_id, "Unknown")
        if p_name not in review_summary:
            review_summary[p_name] = []
        review_summary[p_name].append(f"Rating: {r.rating}/5 - '{r.review_text}'")

    # 4. Construct Data Text for AI
    data_text = "STORE DATA SUMMARY:\n"
    for p_id, p_name in product_names.items():
        count = sales_summary.get(p_name, 0)
        prod_reviews = review_summary.get(p_name, [])
        data_text += f"- Product: {p_name} | Sales: {count} | Reviews: {prod_reviews}\n"

    # 5. Prompt Engineering for JSON Output
    system_msg = "You are a Retail Data Analyst. Analyze store data and provide strategic insights. Output ONLY valid JSON with no markdown formatting."
    
    human_msg = f"""
    Analyze the following store data:
    {data_text}

    Return a JSON object with exactly these keys:
    {{
        "best_performing": "string (product name with highest sales)",
        "worst_performing": "string (product name with lowest sales)",
        "ai_insight": "string (2-3 sentences explaining strategic advice based on data)",
        "market_gaps": ["string", "string", "string"]
    }}
    
    Be concise and output ONLY the JSON object.
    """

    try:
        messages = [
            SystemMessage(content=system_msg),
            HumanMessage(content=human_msg)
        ]
        response = llm.invoke(messages)
        raw_content = response.content
        
        # 6. Clean and Parse JSON
        # Remove markdown code blocks if Llama 3 adds them
        clean_json = raw_content.replace("```json", "").replace("```", "").strip()
        
        insight_data = json.loads(clean_json)
        return insight_data

    except json.JSONDecodeError:
        print(f"JSON Parse Error. Raw Output: {raw_content}")
        return {
            "best_performing": "Error",
            "worst_performing": "Error",
            "ai_insight": "AI generated a response but failed to format it correctly.",
            "market_gaps": []
        }
    except Exception as e:
        print(f"Groq Insight Error: {e}")
        raise HTTPException(status_code=500, detail="AI Service Unavailable")


# ---------------------------------------------------------
# STANDARD CRUD ENDPOINTS (Preserved from original)
# ---------------------------------------------------------

@ai_router.get("/chat/history/{user_id}", description="Fetches the complete chat history of the specified user")
def get_chat_history(user_id: int, db: Session = Depends(get_db)):
    """Retrieve chat history for a specific user"""
    chat_record = db.query(ChatHistory).filter(ChatHistory.user_id == user_id).first()
    if chat_record:
        return {"history": chat_record.history}
    return {"history": []}

@ai_router.get("/sessions/{user_id}", description="Get all chat sessions for a user")
def get_chat_sessions(user_id: int, db: Session = Depends(get_db)):
    """Retrieve all chat sessions for a specific user"""
    sessions = db.query(ChatSession).filter(ChatSession.user_id == user_id).order_by(ChatSession.updated_at.desc()).all()
    return {
        "sessions": [
            {
                "id": session.session_id,
                "title": session.title,
                "messages": session.messages,
                "createdAt": session.created_at.isoformat(),
                "updatedAt": session.updated_at.isoformat()
            }
            for session in sessions
        ]
    }

@ai_router.post("/sessions", description="Create or update a chat session")
def save_chat_session(payload: dict, db: Session = Depends(get_db)):
    """Save or update a chat session"""
    user_id = payload.get("user_id")
    session_id = payload.get("session_id")
    title = payload.get("title", "New Chat")
    messages = payload.get("messages", [])
    
    if not user_id or not session_id:
        raise HTTPException(status_code=400, detail="user_id and session_id are required")
    
    try:
        # Check if session exists
        session = db.query(ChatSession).filter(ChatSession.session_id == str(session_id)).first()
        
        if session:
            # Update existing session
            session.title = title
            session.messages = messages
            session.updated_at = datetime.utcnow()
        else:
            # Create new session
            session = ChatSession(
                user_id=user_id,
                session_id=str(session_id),
                title=title,
                messages=messages
            )
            db.add(session)
        
        db.commit()
        db.refresh(session)
        
        return {
            "success": True,
            "session": {
                "id": session.session_id,
                "title": session.title,
                "messages": session.messages,
                "createdAt": session.created_at.isoformat(),
                "updatedAt": session.updated_at.isoformat()
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@ai_router.delete("/sessions/{session_id}", description="Delete a chat session")
def delete_chat_session(session_id: str, db: Session = Depends(get_db)):
    """Delete a specific chat session"""
    try:
        session = db.query(ChatSession).filter(ChatSession.session_id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        db.delete(session)
        db.commit()
        return {"success": True, "message": "Session deleted"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))