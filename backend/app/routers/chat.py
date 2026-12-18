# app/api/chat.py (example)
from typing import Any, Dict, List, Optional
from uuid import uuid4
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.agents.session_store import get_thread_state, save_thread_state
from app.schemas.agent_schemas import AgentState

router = APIRouter(prefix="/api/chat", tags=["Chat"])


class ChatRequest(BaseModel):
    query: str
    thread_id: Optional[str] = None
    customer_context: Optional[Dict[str, Any]] = None
    chat_history: List[Dict[str, Any]] = Field(default_factory=list)


class ChatResponse(BaseModel):
    thread_id: str
    response: str
    products: List[Dict[str, Any]]
    active_filters: Dict[str, Any]


@router.post("/", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest):
    thread_id = payload.thread_id or f"thread_{uuid4().hex[:12]}"

    # 1. Load persisted per-thread state
    saved = get_thread_state(thread_id)

    # 2. Hydrate AgentState before invoking LangGraph
    initial_state = AgentState(
        query=payload.query,
        customer_context=payload.customer_context,
        chat_history=payload.chat_history,
        last_products=saved["last_products"],
        active_filters=saved["active_filters"],
    )

    # 3. Invoke graph (supports either dict or AgentState output)
    result = graph.invoke(initial_state)
    if isinstance(result, dict):
        response_text = result.get("response", "")
        products = result.get("products") or []
        last_products = result.get("last_products") if "last_products" in result else products
        active_filters = result.get("active_filters") or {}
    else:
        response_text = result.response
        products = result.products or []
        last_products = result.last_products or products
        active_filters = result.active_filters or {}

    # 4. Persist updated state for the next turn
    save_thread_state(
        thread_id=thread_id,
        last_products=last_products,
        active_filters=active_filters,
    )

    return ChatResponse(
        thread_id=thread_id,
        response=response_text,
        products=products,
        active_filters=active_filters,
    )