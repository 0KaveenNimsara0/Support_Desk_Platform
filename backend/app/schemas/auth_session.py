"""Internal authentication result; never used as an API response model."""
from dataclasses import dataclass
from app.schemas.user_schema import UserOut


@dataclass(frozen=True)
class AuthSession:
    user: UserOut
    access_token: str


