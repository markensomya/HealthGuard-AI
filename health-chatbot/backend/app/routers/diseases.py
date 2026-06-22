from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List
from app.auth.jwt import require_admin
from app.database import get_db
import json

router = APIRouter(prefix="/diseases", tags=["diseases"])

class DiseaseBody(BaseModel):
    name: str
    category: str = "general"
    symptoms: List[str] = []
    causes: List[str] = []
    prevention: List[str] = []
    treatment: List[str] = []
    sources: List[str] = []

class ArticleBody(BaseModel):
    title: str
    content: str
    source: str = ""
    source_url: str = ""
    language: str = "en"

def parse_disease(row) -> dict:
    d = dict(row)
    for f in ["symptoms","causes","prevention","treatment","sources"]:
        try: d[f] = json.loads(d[f])
        except: d[f] = []
    return d

@router.get("/")
async def list_diseases():
    db = await get_db()
    async with db.execute("SELECT * FROM diseases WHERE is_active=1") as cur:
        return [parse_disease(r) for r in await cur.fetchall()]

@router.get("/articles/list")
async def list_articles(language: str = "en"):
    db = await get_db()
    async with db.execute("SELECT * FROM articles WHERE is_active=1 AND language=?", (language,)) as cur:
        return [dict(r) for r in await cur.fetchall()]

@router.post("/", dependencies=[Depends(require_admin)])
async def create_disease(body: DiseaseBody):
    db = await get_db()
    async with db.execute(
        "INSERT INTO diseases(name,category,symptoms,causes,prevention,treatment,sources) VALUES(?,?,?,?,?,?,?) RETURNING id",
        (body.name, body.category, json.dumps(body.symptoms), json.dumps(body.causes),
         json.dumps(body.prevention), json.dumps(body.treatment), json.dumps(body.sources))
    ) as cur:
        row = await cur.fetchone()
    await db.commit()
    return {"id": row["id"], "message": "Created"}

@router.delete("/{disease_id}", dependencies=[Depends(require_admin)])
async def delete_disease(disease_id: int):
    db = await get_db()
    await db.execute("UPDATE diseases SET is_active=0 WHERE id=?", (disease_id,))
    await db.commit()
    return {"message": "Deleted"}

@router.post("/articles/", dependencies=[Depends(require_admin)])
async def create_article(body: ArticleBody):
    db = await get_db()
    async with db.execute(
        "INSERT INTO articles(title,content,source,source_url,language) VALUES(?,?,?,?,?) RETURNING id",
        (body.title, body.content, body.source, body.source_url, body.language)
    ) as cur:
        row = await cur.fetchone()
    await db.commit()
    return {"id": row["id"], "message": "Created"}

@router.delete("/articles/{article_id}", dependencies=[Depends(require_admin)])
async def delete_article(article_id: int):
    db = await get_db()
    await db.execute("UPDATE articles SET is_active=0 WHERE id=?", (article_id,))
    await db.commit()
    return {"message": "Deleted"}
