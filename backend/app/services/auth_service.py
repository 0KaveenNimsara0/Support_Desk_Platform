"""
Auth Service - Business logic for user registration and authentication.
Handles password hashing via Argon2 and duplicate email checks.
"""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.core.security import get_password_hash, verify_password
from app.repositories import user_repo, role_repo
from app.models.user import User
from dataclasses import dataclass
from app.core.security import create_access_token
from app.schemas.user_schema import UserRegister, UserLogin, UserOut, ProfileUpdate
from app.schemas.mappers import to_user_dto



def register(db: Session, name: str, email: str, password: str) -> User:
    """
    Register a new user with the default 'Customer' role.
    Verifies that the email is not already taken and hashes the password with Argon2.
    """
    # Check if email is already taken
    existing_user = user_repo.get_by_email(db, email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    # Hash the password (never store plaintext)
    hashed_password = get_password_hash(password)

    # Assign default role 'Customer'
    customer_role = role_repo.get_by_name(db, "Customer")
    if not customer_role:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Default 'Customer' role not found. Run the seed script first.",
        )

    # Persist the new user record
    return user_repo.create(
        db,
        name=name,
        email=email,
        password_hash=hashed_password,
        role_id=customer_role.role_id,
    )


def login(db: Session, email: str, password: str) -> User:
    """
    Authenticate a user by email and password.
    Returns consistent 401 error message to prevent account enumeration.
    """
    user = user_repo.get_by_email(db, email)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    if not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated",
        )

    return user


def update_profile(
    db: Session,
    user: User,
    name: str | None = None,
    avatar_url: str | None = None,
    current_password: str | None = None,
    new_password: str | None = None,
) -> User:
    """
    Update profile details for the authenticated user.
    If updating password, validates the current password first.
    """
    updates = {}
    if name is not None:
        cleaned_name = name.strip()
        if len(cleaned_name) < 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Name must be at least 2 characters",
            )
        updates["name"] = cleaned_name

    if avatar_url is not None:
        updates["avatar_url"] = avatar_url

    if new_password:
        if not current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is required to set a new password",
            )
        if not verify_password(current_password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect",
            )
        if len(new_password) < 8:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="New password must be at least 8 characters long",
            )
        updates["password_hash"] = get_password_hash(new_password)

    if updates:
        return user_repo.update(db, user, updates)
    return user


# Application entry points consume request DTOs and return public DTOs.


@dataclass(frozen=True)
class AuthSession:
    user: UserOut
    access_token: str


def register_account(db: Session, data: UserRegister) -> UserOut:
    return to_user_dto(register(db, name=data.name, email=data.email, password=data.password))


def authenticate(db: Session, data: UserLogin) -> AuthSession:
    user = login(db, email=data.email, password=data.password)
    return AuthSession(user=to_user_dto(user), access_token=create_access_token(subject=user.user_id))


def get_profile(user: User) -> UserOut:
    return to_user_dto(user)


def edit_profile(db: Session, user: User, data: ProfileUpdate) -> UserOut:
    return to_user_dto(update_profile(db, user, **data.model_dump()))
