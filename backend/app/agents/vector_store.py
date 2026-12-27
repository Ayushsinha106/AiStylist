from langchain_postgres import PGVector
from app.agents.embeddings import get_embeddings
import json, os

COLLECTION_NAME = os.getenv("PGVECTOR_COLLECTION", "products")

def _pg_connection_string() -> str:
    url = os.environ["DATABASE_URL"]
    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)
    return url

def get_vector_store():
    return PGVector(
        embeddings=get_embeddings(),
        collection_name=COLLECTION_NAME,
        connection=_pg_connection_string(),
        use_jsonb=True,
    )

def clean_metadata(metadata: dict | None) -> dict:
    if not metadata:
        return {}
    cleaned = {}
    for k, v in metadata.items():
        if v is None:
            continue
        cleaned[k] = json.dumps(v) if isinstance(v, (list, dict)) else v
    return cleaned

def _normalize_text(description: str | None, metadata: dict | None) -> str:
    text = (description or "").strip()
    if text:
        return text
    fallback = (metadata or {}).get("name") or "Product"
    return str(fallback).strip() or "Product"


def add_product_to_vectorstore(product_id: str, description: str, metadata: dict):
    store = get_vector_store()
    pid = str(product_id)
    safe_metadata = clean_metadata(metadata)
    safe_text = _normalize_text(description, safe_metadata)
    store.add_texts(texts=[safe_text], metadatas=[safe_metadata], ids=[pid])


def update_product_in_vectorstore(product_id: str, description: str, metadata: dict):
    store = get_vector_store()
    pid = str(product_id)
    try:
        store.delete(ids=[pid])
    except Exception as e:
        print(f"Warning deleting old vector for {pid}: {e}")
    add_product_to_vectorstore(pid, description, metadata)


def delete_product_from_vectorstore(product_id: str):
    store = get_vector_store()
    try:
        store.delete(ids=[str(product_id)])
    except Exception as e:
        print(f"Error deleting product {product_id} from vector store: {e}")