from sqlalchemy import Column, Integer, DateTime, ForeignKey, JSON, String
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.connection import Base

class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    
    # Stores the entire chat log as a JSON list
    history = Column(JSON, nullable=True, default=[]) 
    
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="chat_history")

class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    session_id = Column(String, unique=True, nullable=False, index=True)  # Frontend-generated ID
    title = Column(String, default="New Chat")
    messages = Column(JSON, nullable=True, default=[])  # List of message objects
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="chat_sessions")