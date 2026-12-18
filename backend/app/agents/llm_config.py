from langchain_groq import ChatGroq
from dotenv import load_dotenv
import os

load_dotenv()

def get_llm():
    """
    Returns a Groq AI model if API key is available, otherwise returns None
    """
    try:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            print("WARNING: GROQ_API_KEY not found. AI agent features will be disabled.")
            return None
        return ChatGroq(
            model="openai/gpt-oss-120b",
            temperature=0.7,
            groq_api_key=api_key
        )
    except Exception as e:
        print(f"WARNING: Could not initialize Groq AI: {e}")
        return None
