from langchain_chroma import Chroma
from app.agents.embeddings import get_embeddings
import json

CHROMA_PATH = "app/agents/chroma_store"

def get_vector_store():
    embeddings = get_embeddings()
    return Chroma(persist_directory=CHROMA_PATH, embedding_function=embeddings)

def clean_metadata(metadata: dict):
    cleaned = {}
    for k, v in metadata.items():
        # Convert lists & dicts → JSON strings
        if isinstance(v, (list, dict)):
            cleaned[k] = json.dumps(v)
        else:
            cleaned[k] = v
    return cleaned

def add_product_to_vectorstore(product_id: str, description: str, metadata: dict):
    store = get_vector_store()
    safe_metadata = clean_metadata(metadata)
    store.add_texts(texts=[description], metadatas=[safe_metadata], ids=[product_id])
    # Note: persist() is no longer needed in Chroma 0.4.x+ as docs are auto-persisted

def update_product_in_vectorstore(product_id: str, description: str, metadata: dict):
    """Update a product in the vector store by deleting and re-adding it"""
    store = get_vector_store()
    # Delete the old entry
    try:
        store.delete(ids=[product_id])
    except:
        pass  # If it doesn't exist, continue
    
    # Add the updated entry
    safe_metadata = clean_metadata(metadata)
    store.add_texts(texts=[description], metadatas=[safe_metadata], ids=[product_id])
    # Note: persist() is no longer needed in Chroma 0.4.x+ as docs are auto-persisted

def delete_product_from_vectorstore(product_id: str):
    """Delete a product from the vector store"""
    store = get_vector_store()
    try:
        store.delete(ids=[product_id])
        # Note: persist() is no longer needed in Chroma 0.4.x+ as docs are auto-persisted
    except Exception as e:
        print(f"Error deleting product {product_id} from vector store: {e}")
