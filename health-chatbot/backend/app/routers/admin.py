from fastapi import APIRouter, Depends
from app.auth.jwt import require_admin
from app.database import get_db

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/stats", dependencies=[Depends(require_admin)])
async def get_stats():
    db = await get_db()
    async with db.execute("SELECT COUNT(*) as c FROM users WHERE role='user'") as cur:
        users = (await cur.fetchone())["c"]
    async with db.execute("SELECT COUNT(*) as c FROM sessions") as cur:
        sessions = (await cur.fetchone())["c"]
    async with db.execute("SELECT COUNT(*) as c FROM messages") as cur:
        messages = (await cur.fetchone())["c"]
    async with db.execute("SELECT COUNT(*) as c FROM diseases WHERE is_active=1") as cur:
        diseases = (await cur.fetchone())["c"]
    async with db.execute("SELECT COUNT(*) as c FROM articles WHERE is_active=1") as cur:
        articles = (await cur.fetchone())["c"]
    async with db.execute(
        "SELECT COUNT(DISTINCT user_id) as c FROM sessions WHERE updated_at >= datetime('now','-7 days')"
    ) as cur:
        active = (await cur.fetchone())["c"]
    return {
        "total_users": users, "total_chat_sessions": sessions,
        "total_messages": messages, "total_diseases": diseases,
        "total_articles": articles, "active_users_7days": active
    }

@router.get("/users", dependencies=[Depends(require_admin)])
async def list_users():
    db = await get_db()
    async with db.execute("SELECT id,name,email,role,language,created_at FROM users") as cur:
        return [dict(r) for r in await cur.fetchall()]
