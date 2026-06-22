from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    timestamp: datetime = None
    language: str = "en"

class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str
    session_id: str
    sources: Optional[List[str]] = []
    is_misinformation: bool = False
    misinformation_note: Optional[str] = None

class SymptomCheckRequest(BaseModel):
    symptoms: List[str]
    age: Optional[int] = None
    gender: Optional[str] = None
    language: str = "en"

class SymptomCheckResponse(BaseModel):
    possible_conditions: List[dict]
    disclaimer: str
    recommendations: List[str]
