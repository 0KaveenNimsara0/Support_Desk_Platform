"""
Auth Routes - Handle registration, login, logout, and current user info.
All authentication endpoints are prefixed under /api/auth.
"""
from app.schemas.common_schema import MessageResponse
from app.core.errors import InvalidInput
from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.auth_cookies import set_session_cookie, clear_session_cookie
from app.core.deps import get_current_user
from app.services import auth_service
from app.schemas.user_schema import (
    EmailChangeRequest,
    EmailVerificationInput,
    UserRegister,
    UserLogin,
    UserOut,
    ProfileUpdate,
)
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user account with default role 'Customer'.
    """
    return auth_service.register_account(db, user_in)


@router.post("/login", response_model=UserOut)
def login_user(user_in: UserLogin, response: Response, db: Session = Depends(get_db)):
    """
    Authenticate user and set a signed JWT inside a secure HttpOnly cookie.
    Using an HttpOnly cookie prevents token theft via client-side XSS attacks.
    """
    session = auth_service.authenticate(db, user_in)
    set_session_cookie(response, session.access_token)
    return session.user


@router.post("/logout", response_model=MessageResponse)
def logout_user(response: Response):
    """
    Logout by clearing the auth session cookie.
    """
    clear_session_cookie(response)
    return {"message": "Logged out successfully"}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """
    Return the profile of the currently authenticated user.
    """
    return auth_service.get_profile(current_user)


@router.patch("/profile", response_model=UserOut)
def update_user_profile(
    profile_in: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update current authenticated user's profile information (name or password).
    """
    return auth_service.edit_profile(db, current_user, profile_in)


@router.post("/email-verification/send", response_model=MessageResponse)
def send_email_verification(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return auth_service.request_email_verification(db, current_user)


@router.post("/email-verification/verify", response_model=UserOut)
def verify_email(
    verification: EmailVerificationInput,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = auth_service.verify_email(db, current_user, verification)
    if isinstance(result, dict):
        raise InvalidInput(detail=result["error"])
    return result


@router.post("/email-change", response_model=MessageResponse)
def request_email_change(
    change: EmailChangeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return auth_service.request_email_change(db, current_user, change)
