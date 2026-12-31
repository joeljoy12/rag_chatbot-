import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from database import as_id, db, utcnow

SQLITE_PATH = Path(__file__).resolve().parent / "clouddesk.db"


def parse_datetime(value):
    if not value:
        return utcnow()
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    text = str(value).replace("Z", "+00:00")
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return utcnow()
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def parse_json(value, default):
    if value is None or value == "":
        return default
    if isinstance(value, (list, dict)):
        return value
    try:
        return json.loads(value)
    except (TypeError, json.JSONDecodeError):
        return default


def migrate_sqlite_if_needed() -> None:
    if not SQLITE_PATH.exists():
        return
    if db.admin_users.count_documents({}) or db.conversations.count_documents({}):
        return

    connection = sqlite3.connect(SQLITE_PATH)
    connection.row_factory = sqlite3.Row
    try:
        conversations = connection.execute("SELECT * FROM conversations").fetchall()
        messages = connection.execute("SELECT * FROM messages").fetchall()
        tickets = connection.execute("SELECT * FROM support_tickets").fetchall()
        leads = connection.execute("SELECT * FROM leads").fetchall()
        admins = connection.execute("SELECT * FROM admin_users").fetchall()
        sessions = connection.execute("SELECT * FROM admin_sessions").fetchall()
    except sqlite3.Error as exc:
        print(f"SQLite migration skipped: {exc}")
        return
    finally:
        connection.close()

    if conversations:
        db.conversations.insert_many([
            {
                "_id": as_id(row["id"]),
                "created_at": parse_datetime(row["created_at"]),
                "updated_at": parse_datetime(row["updated_at"]),
            }
            for row in conversations
        ])

    if messages:
        db.messages.insert_many([
            {
                "_id": as_id(row["id"]),
                "conversation_id": as_id(row["conversation_id"]),
                "role": row["role"],
                "content": row["content"],
                "sources": parse_json(row["sources"], None),
                "is_error": bool(row["is_error"]),
                "created_at": parse_datetime(row["created_at"]),
            }
            for row in messages
        ])

    if tickets:
        db.support_tickets.insert_many([
            {
                "_id": as_id(row["id"]),
                "conversation_id": as_id(row["conversation_id"]),
                "customer": row["customer"],
                "email": (row["email"] or "").strip().lower(),
                "subject": row["subject"],
                "body": row["body"],
                "status": row["status"],
                "priority": row["priority"],
                "assigned": row["assigned"],
                "notes": parse_json(row["notes"], []),
                "messages": parse_json(row["messages"], []),
                "created_at": parse_datetime(row["created_at"]),
                "updated_at": parse_datetime(row["updated_at"]),
            }
            for row in tickets
        ])

    if leads:
        db.leads.insert_many([
            {
                "_id": as_id(row["id"]),
                "name": row["name"],
                "email": (row["email"] or "").strip().lower(),
                "company": row["company"] or "",
                "source": row["source"],
                "status": row["status"],
                "notes": row["notes"] or "",
                "created_at": parse_datetime(row["created_at"]),
                "updated_at": parse_datetime(row["updated_at"]),
            }
            for row in leads
        ])

    if admins:
        db.admin_users.insert_many([
            {
                "_id": as_id(row["id"]),
                "name": row["name"],
                "email": (row["email"] or "").strip().lower(),
                "password_hash": row["password_hash"],
                "role": row["role"],
                "created_at": parse_datetime(row["created_at"]),
            }
            for row in admins
        ])

    if sessions:
        db.admin_sessions.insert_many([
            {
                "_id": as_id(row["id"]),
                "token": row["token"],
                "admin_id": as_id(row["admin_id"]),
                "expires_at": parse_datetime(row["expires_at"]),
                "created_at": parse_datetime(row["created_at"]),
            }
            for row in sessions
        ])

    print(
        "Migrated SQLite data to MongoDB: "
        f"{len(conversations)} conversations, {len(messages)} messages, "
        f"{len(admins)} admins"
    )
