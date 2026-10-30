import jwt
from datetime import datetime, timedelta, timezone
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from app.core.config import settings

# Initialize Argon2 password hasher
ph = PasswordHasher()


def get_password_hash(password: str) -> str:
    """
    Hash a password using Argon2.
    Argon2 is memory-hard and provides superior resistance against GPU/ASIC cracking.
    """
    return ph.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plaintext password against an Argon2 hash.
    """
    try:
        return ph.verify(hashed_password, plain_password)
    except VerifyMismatchError:
        return False


def create_access_token(subject: str | int) -> str:
    """
    Create a JWT access token containing the user ID as subject.
    """
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm="HS256")
    return encoded_jwt


def decode_access_token(token: str) -> str:
    """Verify the signed token and return its subject; reject malformed subjects."""
    from uuid import UUID
    from jwt.exceptions import InvalidTokenError

    payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    subject = payload.get("sub")
    try:
        if not isinstance(subject, str):
            raise ValueError("Missing subject")
        return str(UUID(subject))
    except ValueError as exc:
        raise InvalidTokenError("Invalid subject") from exc
