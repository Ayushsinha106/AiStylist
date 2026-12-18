from app.agents.graph.conversation_flow import build_conversation_graph

graph = build_conversation_graph()

def run_ai_agent(query: str, chat_history: list = None, customer_context: dict = None):
    if chat_history is None:
        chat_history = []
    result = graph.invoke({"query": query, "chat_history": chat_history, "customer_context": customer_context})
    return result["response"]
