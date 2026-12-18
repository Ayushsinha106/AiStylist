from app.agents.vector_store import CHROMA_PATH, get_vector_store
import shutil
import os


def delete_all_embeddings():
    """Delete all embeddings directly from the vector store (no DB table required)."""
    print("=" * 80)
    print("🗑️  PRODUCT EMBEDDINGS DELETOR")
    print("=" * 80)

    try:
        store = get_vector_store()

        # Option A: Delete/reset the collection directly via Chroma
        try:
            if hasattr(store, "reset_collection"):
                store.reset_collection()
            else:
                store.delete_collection()
            print("✓ Reset Chroma collection successfully")
        except Exception:
            pass

        # Option B: Also remove persisted directory if still present, then recreate clean store
        if os.path.exists(CHROMA_PATH):
            shutil.rmtree(CHROMA_PATH)
            print(f"✓ Removed vector store directory: {CHROMA_PATH}")

        # Re-initialize empty collection so future add_texts() calls work cleanly
        get_vector_store()
        print("✅ All old embeddings deleted and fresh vector store initialized.")

    except Exception as e:
        print(f"❌ Fatal error: {e}")
        import traceback
        traceback.print_exc()