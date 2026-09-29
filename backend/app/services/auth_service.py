"""
Auth Service - Business logic for user registration and authentication.
Handles password hashing via Argon2 and duplicate email checks.
"""
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.core.security import get_password_hash, verify_password
from app.repositories import user_repo, role_repo
from app.models.user import User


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
