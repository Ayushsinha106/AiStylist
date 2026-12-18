from dotenv import load_dotenv

load_dotenv()

def get_embeddings():
    """
    Uses HuggingFace embeddings (free and local)
    Compatible with Groq-based agents
    """
    try:
        from langchain_huggingface import HuggingFaceEmbeddings
        model_name = "all-MiniLM-L6-v2"
        return HuggingFaceEmbeddings(model_name=model_name)
    except ImportError:
        print("WARNING: langchain-huggingface not installed. Trying legacy import...")
        try:
            from langchain_community.embeddings import HuggingFaceEmbeddings
            model_name = "all-MiniLM-L6-v2"
            return HuggingFaceEmbeddings(model_name=model_name)
        except Exception as e:
            print(f"ERROR: Could not load embeddings: {e}")
            print("Please install: pip install sentence-transformers langchain-huggingface")
            return None
