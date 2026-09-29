"""
Auth Routes - Handle registration, login, logout, and current user info.
All authentication endpoints are prefixed under /api/auth.
"""
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.security import create_access_token
from app.core.config import settings
from app.core.deps import get_current_user
from app.services.auth_service import register, login, update_profile
from app.schemas.user_schema import UserRegister, UserLogin, UserOut, ProfileUpdate
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user account with default role 'Customer'.
    """
    user = register(db, name=user_in.name, email=user_in.email, password=user_in.password)
    return _build_user_response(user)


@router.post("/login", response_model=UserOut)
def login_user(user_in: UserLogin, response: Response, db: Session = Depends(get_db)):
    """
    Authenticate user and set a signed JWT inside a secure HttpOnly cookie.
    Using an HttpOnly cookie prevents token theft via client-side XSS attacks.
    """
    user = login(db, email=user_in.email, password=user_in.password)

    # Create JWT with user_id as the subject
    token = create_access_token(subject=user.user_id)

    # Store token in HttpOnly cookie
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite=settings.COOKIE_SAMESITE,
        secure=settings.COOKIE_SECURE,
        path="/",
    )
    return _build_user_response(user)


@router.post("/logout")
def logout_user(response: Response):
    """
    Logout by clearing the auth session cookie.
    """
    response.delete_cookie(key="access_token", path="/")
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Return the profile of the currently authenticated user.
    """
    return _build_user_response(current_user)


@router.patch("/profile", response_model=UserOut)
def update_user_profile(
    profile_in: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update current authenticated user's profile information (name or password).
    """
    updated_user = update_profile(
        db,
        user=current_user,
        name=profile_in.name,
        avatar_url=profile_in.avatar_url,
        current_password=profile_in.current_password,
        new_password=profile_in.new_password,
    )
    return _build_user_response(updated_user)


def _build_user_response(user: User) -> dict:
    """
    Helper to construct a UserOut dictionary from a User ORM model,
    resolving the role name from the relationship.
    """
    return {
        "user_id": user.user_id,
        "name": user.name,
        "email": user.email,
        "role_name": user.role.role_name,
        "is_active": user.is_active,
        "avatar_url": user.avatar_url,
        "created_at": user.created_at,
    }
