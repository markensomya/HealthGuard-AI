from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DiseaseCreate(BaseModel):
    name: str
    aliases: List[str] = []
    symptoms: List[str]
    causes: List[str]
    prevention: List[str]
    treatment: List[str]
    sources: List[str] = []
    category: str  # e.g., "infectious", "chronic", "vector-borne"
    is_active: bool = True

class DiseaseOut(DiseaseCreate):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

class ArticleCreate(BaseModel):
    title: str
    content: str
    disease_tags: List[str] = []
    source: str
    source_url: Optional[str] = None
    language: str = "en"
    is_active: bool = True

class ArticleOut(ArticleCreate):
    id: str
    created_at: datetime
