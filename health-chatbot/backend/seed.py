"""
Seed script to create admin user and initial disease data.
Run: python seed.py
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from passlib.context import CryptContext

MONGO_URL = "mongodb://localhost:27017"
DB_NAME = "health_chatbot"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

ADMIN = {
    "name": "Admin",
    "email": "admin@healthguard.ai",
    "password": pwd_context.hash("Admin@123"),
    "role": "admin",
    "language": "en",
    "created_at": datetime.utcnow(),
}

async def seed():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    # Admin user
    existing = await db.users.find_one({"email": ADMIN["email"]})
    if not existing:
        await db.users.insert_one(ADMIN)
        print(f"✅ Admin created: {ADMIN['email']} / Admin@123")
    else:
        print("Admin already exists")

    # Indexes
    await db.users.create_index("email", unique=True)
    await db.sessions.create_index([("user_id", 1), ("updated_at", -1)])
    await db.diseases.create_index("name")
    print("✅ Database indexes created")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
