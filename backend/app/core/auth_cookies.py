"""HTTP cookie transport for authentication sessions."""
from fastapi import Response
from app.core.config import settings


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key="access_token", value=token, httponly=True,
        samesite=settings.COOKIE_SAMESITE, secure=settings.COOKIE_SECURE, path="/",
    )


def clear_session_cookie(response: Response) -> None:
    response.delete_cookie(key="access_token", path="/")
