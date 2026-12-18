# app/agents/session_store.py
from threading import Lock
import time
from typing import Any, Dict

TTL_SECONDS = 60 * 60 * 2  # 2 hours
_STORE: Dict[str, Dict[str, Any]] = {}
_LOCK = Lock()


def get_thread_state(thread_id: str) -> Dict[str, Any]:
    now = time.time()
    with _LOCK:
        entry = _STORE.get(thread_id)
        if not entry or (now - entry["updated_at"]) > TTL_SECONDS:
            _STORE.pop(thread_id, None)
            return {"last_products": [], "active_filters": {}}
        return {
            "last_products": list(entry.get("last_products") or []),
            "active_filters": dict(entry.get("active_filters") or {}),
        }


def save_thread_state(
    thread_id: str,
    last_products: list,
    active_filters: dict,
) -> None:
    with _LOCK:
        _STORE[thread_id] = {
            "last_products": list(last_products or []),
            "active_filters": dict(active_filters or {}),
            "updated_at": time.time(),
        }