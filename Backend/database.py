import os
import re
from datetime import datetime, timezone
from pathlib import Path
from uuid import UUID, uuid4

from dotenv import load_dotenv
from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.errors import PyMongoError

load_dotenv(Path(__file__).resolve().parent / ".env")

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB = os.getenv("MONGODB_DB", "clouddesk")

client = MongoClient(
    MONGODB_URI,
    serverSelectionTimeoutMS=5000,
    tz_aware=True,
    uuidRepresentation="standard",
)
db = client[MONGODB_DB]


def utcnow():
    return datetime.now(timezone.utc)


def new_id() -> str:
    return str(uuid4())


def as_id(value) -> str | None:
    if value is None:
        return None
    if isinstance(value, UUID):
        return str(value)
    text = str(value).strip()
    if not text:
        return None
    try:
        return str(UUID(text))
    except ValueError:
        return text


def ping() -> None:
    client.admin.command("ping")


def ensure_indexes() -> None:
    db.admin_users.create_index("email", unique=True)
    db.admin_sessions.create_index("token", unique=True)
    db.admin_sessions.create_index("admin_id")
    db.messages.create_index([("conversation_id", ASCENDING), ("created_at", ASCENDING)])
    db.conversations.create_index([("updated_at", DESCENDING)])
    db.support_tickets.create_index([("created_at", DESCENDING)])
    db.leads.create_index("email")
    db.leads.create_index([("created_at", DESCENDING)])


def get_db():
    yield db


def find_lead_by_email(email: str):
    pattern = f"^{re.escape(email.strip())}$"
    return db.leads.find_one({"email": {"$regex": pattern, "$options": "i"}})


def database_status() -> str:
    try:
        ping()
        return "connected"
    except PyMongoError as exc:
        print(f"Database health check failed: {exc}")
        return "disconnected"
