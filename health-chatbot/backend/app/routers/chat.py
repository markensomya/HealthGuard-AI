from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from app.auth.jwt import get_current_user
from app.services.ai_service import chat_with_ai, check_symptoms, check_misinformation
from app.database import get_db
import uuid, json

router = APIRouter(prefix="/chat", tags=["chat"])

class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    session_id: Optional[str] = None

class SymptomRequest(BaseModel):
    symptoms: List[str]
    age: Optional[int] = None
    gender: Optional[str] = "male"
    language: str = "en"

@router.post("/message")
async def send_message(body: ChatRequest, user=Depends(get_current_user)):
    db = await get_db()
    session_id = body.session_id or str(uuid.uuid4())

    # Ensure session exists
    async with db.execute("SELECT id FROM sessions WHERE session_id=? AND user_id=?",
                          (session_id, user["id"])) as cur:
        if not await cur.fetchone():
            await db.execute(
                "INSERT INTO sessions(session_id,user_id) VALUES(?,?)",
                (session_id, user["id"])
            )

    # Load last 6 messages for context
    async with db.execute(
        "SELECT role,content FROM messages WHERE session_id=? ORDER BY id DESC LIMIT 6",
        (session_id,)
    ) as cur:
        rows = await cur.fetchall()
    history = [{"role": r["role"], "content": r["content"]} for r in reversed(rows)]

    # Detect misinformation
    is_misinfo, misinfo_note = await check_misinformation(body.message)

    # AI response
    reply, sources = await chat_with_ai(body.message, body.language, history)

    # Save messages
    await db.execute("INSERT INTO messages(session_id,role,content) VALUES(?,?,?)",
                     (session_id, "user", body.message))
    await db.execute("INSERT INTO messages(session_id,role,content) VALUES(?,?,?)",
                     (session_id, "assistant", reply))
    await db.execute("UPDATE sessions SET updated_at=datetime('now') WHERE session_id=?", (session_id,))
    await db.commit()

    return {
        "reply": reply,
        "session_id": session_id,
        "sources": sources,
        "is_misinformation": is_misinfo,
        "misinformation_note": misinfo_note or None,
    }

@router.post("/symptom-check")
async def symptom_check(body: SymptomRequest, user=Depends(get_current_user)):
    return await check_symptoms(body.symptoms, body.age, body.gender, body.language)

@router.get("/history")
async def get_history(user=Depends(get_current_user)):
    db = await get_db()
    async with db.execute(
        "SELECT s.session_id, s.created_at, s.updated_at, m.content as last_msg "
        "FROM sessions s LEFT JOIN messages m ON m.id=("
        "  SELECT id FROM messages WHERE session_id=s.session_id ORDER BY id DESC LIMIT 1"
        ") WHERE s.user_id=? ORDER BY s.updated_at DESC LIMIT 20",
        (user["id"],)
    ) as cur:
        rows = await cur.fetchall()
    return [dict(r) for r in rows]

@router.get("/history/{session_id}")
async def get_session(session_id: str, user=Depends(get_current_user)):
    db = await get_db()
    async with db.execute("SELECT id FROM sessions WHERE session_id=? AND user_id=?",
                          (session_id, user["id"])) as cur:
        if not await cur.fetchone():
            raise HTTPException(404, "Not found")
    async with db.execute(
        "SELECT role,content,created_at FROM messages WHERE session_id=? ORDER BY id",
        (session_id,)
    ) as cur:
        msgs = [dict(r) for r in await cur.fetchall()]
    return {"session_id": session_id, "messages": msgs}

@router.delete("/history/{session_id}")
async def delete_session(session_id: str, user=Depends(get_current_user)):
    db = await get_db()
    await db.execute("DELETE FROM messages WHERE session_id=?", (session_id,))
    await db.execute("DELETE FROM sessions WHERE session_id=? AND user_id=?", (session_id, user["id"]))
    await db.commit()
    return {"message": "Deleted"}
