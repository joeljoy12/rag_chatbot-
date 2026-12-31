import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
SQLITE_PATH = Path(__file__).resolve().parent / "clouddesk.db"
SQLITE_URL = f"sqlite:///{SQLITE_PATH.as_posix()}"


def _is_usable_postgres_url(url: str | None) -> bool:
    if not url:
        return False
    if "YOUR_PASSWORD" in url:
        return False
    return url.startswith("postgresql")


def _make_engine():
    if _is_usable_postgres_url(DATABASE_URL):
        try:
            postgres_engine = create_engine(DATABASE_URL, pool_pre_ping=True)
            with postgres_engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            print("Connected to PostgreSQL")
            return postgres_engine
        except Exception as exc:
            print(f"PostgreSQL unavailable ({exc}). Falling back to SQLite.")

    print(f"Using SQLite database at {SQLITE_PATH}")
    return create_engine(
        SQLITE_URL,
        connect_args={"check_same_thread": False},
        pool_pre_ping=True,
    )


engine = _make_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
