from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class AgentState(BaseModel):
    query: str = ""
    customer_context: Optional[Dict[str, Any]] = None
    chat_history: List[Dict[str, Any]] = Field(default_factory=list)

    # Current & carried-over retrieval state
    products: List[Dict[str, Any]] = Field(default_factory=list)
    last_products: List[Dict[str, Any]] = Field(default_factory=list)
    active_filters: Dict[str, Any] = Field(default_factory=dict)

    response: str = ""