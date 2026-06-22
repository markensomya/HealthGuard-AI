from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from app.auth.jwt import hash_password, verify_password, create_access_token
from app.database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterBody(BaseModel):
    name: str
    email: EmailStr
    password: str
    language: str = "en"

class LoginBody(BaseModel):
    email: EmailStr
    password: str

def user_out(row: dict) -> dict:
    return {
        "id": row["id"], "name": row["name"], "email": row["email"],
        "role": row["role"], "language": row["language"], "created_at": row["created_at"]
    }

@router.post("/register")
async def register(body: RegisterBody):
    db = await get_db()
    async with db.execute("SELECT id FROM users WHERE email=?", (body.email,)) as cur:
        if await cur.fetchone():
            raise HTTPException(status_code=400, detail="Email already registered")
    async with db.execute(
        "INSERT INTO users(name,email,password,language) VALUES(?,?,?,?) RETURNING *",
        (body.name, body.email, hash_password(body.password), body.language)
    ) as cur:
        row = dict(await cur.fetchone())
    await db.commit()
    token = create_access_token({"sub": str(row["id"])})
    return {"access_token": token, "token_type": "bearer", "user": user_out(row)}

@router.post("/login")
async def login(body: LoginBody):
    db = await get_db()
    async with db.execute("SELECT * FROM users WHERE email=?", (body.email,)) as cur:
        row = await cur.fetchone()
    if not row or not verify_password(body.password, row["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    row = dict(row)
    token = create_access_token({"sub": str(row["id"])})
    return {"access_token": token, "token_type": "bearer", "user": user_out(row)}
