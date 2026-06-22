from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import init_db, close_db
from app.routers import auth, chat, diseases, location, voice, admin
from app.auth.jwt import hash_password

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    await _seed_admin()
    yield
    await close_db()

async def _seed_admin():
    from app.database import get_db
    db = await get_db()
    async with db.execute("SELECT id FROM users WHERE email='admin@healthguard.ai'") as cur:
        if not await cur.fetchone():
            await db.execute(
                "INSERT INTO users(name,email,password,role,language) VALUES(?,?,?,?,?)",
                ("Admin", "admin@healthguard.ai", hash_password("Admin@123"), "admin", "en")
            )
            await db.commit()
            print("Admin seeded: admin@healthguard.ai / Admin@123")

app = FastAPI(title="HealthGuard AI API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(diseases.router)
app.include_router(location.router)
app.include_router(voice.router)
app.include_router(admin.router)

@app.get("/")
def root():
    return {"message": "HealthGuard AI API", "status": "running", "docs": "/docs"}
