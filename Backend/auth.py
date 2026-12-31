import hashlib
import hmac
import secrets
from datetime import timedelta

from models import utcnow

PBKDF2_ITERATIONS = 120_000
SESSION_DAYS = 7


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        PBKDF2_ITERATIONS,
    )
    return f"{salt}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, digest = stored.split("$", 1)
    except ValueError:
        return False
    check = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        PBKDF2_ITERATIONS,
    ).hex()
    return hmac.compare_digest(check, digest)


def new_session_token() -> str:
    return secrets.token_urlsafe(32)


def session_expiry():
    return utcnow() + timedelta(days=SESSION_DAYS)
