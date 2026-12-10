"""
Auth Service - Business logic for user registration and authentication.
Handles password hashing via Argon2 and duplicate email checks.
"""
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.db.unit_of_work import transactional
from app.core.errors import AccessDenied, AuthenticationFailed, InternalFailure, InvalidInput
from sqlalchemy.orm import Session
from app.core.security import get_password_hash, verify_password
from app.repositories import user_repo, role_repo
from app.models.user import User
from app.schemas.auth_session import AuthSession
from app.core.security import create_access_token
from app.schemas.user_schema import (
    EmailChangeRequest,
    EmailVerificationInput,
    UserRegister,
    UserLogin,
    UserOut,
    ProfileUpdate,
)
from app.mappers.response_mapper import to_user_dto
from app.services.notification_service import enqueue_email

EMAIL_OTP_LENGTH = 6
EMAIL_OTP_TTL = timedelta(minutes=10)
EMAIL_OTP_RESEND_COOLDOWN = timedelta(seconds=60)
EMAIL_OTP_MAX_ATTEMPTS = 5


def _otp_digest(user: User, code: str) -> str:
    value = f"{user.user_id}:{code}".encode("utf-8")
    return hmac.new(settings.JWT_SECRET.encode("utf-8"), value, hashlib.sha256).hexdigest()


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value


def _queue_email_verification(db: Session, user: User, target_email: str) -> None:
    code = f"{secrets.randbelow(10 ** EMAIL_OTP_LENGTH):0{EMAIL_OTP_LENGTH}d}"
    sent_at = datetime.now(timezone.utc)
    user_repo.update(
        db,
        user,
        {
            "email_otp_hash": _otp_digest(user, code),
            "email_otp_expires_at": sent_at + EMAIL_OTP_TTL,
            "email_otp_sent_at": sent_at,
            "email_otp_attempts": 0,
        },
    )
    enqueue_email(
        db,
        user,
        target_email,
        "email_verification",
        "Verify your Support Desk email",
        (
            f"Your Support Desk verification code is {code}.\n\n"
            "This code expires in 10 minutes. Enter it in your Account & Profile Settings."
        ),
    )


def register(db: Session, name: str, email: str, password: str) -> User:
    """
    Register a new user with the default 'Customer' role.
    Verifies that the email is not already taken and hashes the password with Argon2.
    """
    # Check if email is already taken
    email = email.strip().lower()
    existing_user = user_repo.get_by_email(db, email)
    if existing_user:
        raise InvalidInput(detail="Email already registered",
        )
    existing_pending_email = user_repo.get_by_pending_email(db, email)
    if existing_pending_email:
        raise InvalidInput(detail="Email is already pending verification on another account")

    # Hash the password (never store plaintext)
    hashed_password = get_password_hash(password)

    # Assign default role 'Customer'
    customer_role = role_repo.get_by_name(db, "Customer")
    if not customer_role:
        raise InternalFailure(detail="Default 'Customer' role not found. Run the seed script first.",
        )

    user = user_repo.create(
        db,
        name=name,
        email=email,
        password_hash=hashed_password,
        role_id=customer_role.role_id,
        email_verified=False,
        pending_email=email,
    )
    _queue_email_verification(db, user, email)
    return user


def login(db: Session, email: str, password: str) -> User:
    """
    Authenticate a user by email and password.
    Returns consistent 401 error message to prevent account enumeration.
    """
    user = user_repo.get_by_email(db, email)
    if not user:
        raise AuthenticationFailed(detail="Incorrect email or password",
        )

    if not verify_password(password, user.password_hash):
        raise AuthenticationFailed(detail="Incorrect email or password",
        )

    if not user.is_active:
        raise AccessDenied(detail="Account is deactivated",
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
            raise InvalidInput(detail="Name must be at least 2 characters",
            )
        updates["name"] = cleaned_name

    if avatar_url is not None:
        updates["avatar_url"] = avatar_url

    if new_password:
        if not current_password:
            raise InvalidInput(detail="Current password is required to set a new password",
            )
        if not verify_password(current_password, user.password_hash):
            raise InvalidInput(detail="Current password is incorrect",
            )
        if len(new_password) < 8:
            raise InvalidInput(detail="New password must be at least 8 characters long",
            )
        updates["password_hash"] = get_password_hash(new_password)

    if updates:
        return user_repo.update(db, user, updates)
    return user


# Application entry points consume request DTOs and return public DTOs.


@transactional
def register_account(db: Session, data: UserRegister) -> UserOut:
    return to_user_dto(register(db, name=data.name, email=data.email, password=data.password))


def authenticate(db: Session, data: UserLogin) -> AuthSession:
    user = login(db, email=data.email, password=data.password)
    return AuthSession(user=to_user_dto(user), access_token=create_access_token(subject=user.user_id))


def get_profile(user: User) -> UserOut:
    return to_user_dto(user)


@transactional
def edit_profile(db: Session, user: User, data: ProfileUpdate) -> UserOut:
    return to_user_dto(update_profile(db, user, **data.model_dump()))


@transactional
def request_email_verification(db: Session, user: User) -> dict[str, str]:
    if user.email_verified and user.pending_email is None:
        raise InvalidInput(detail="Your email address is already verified")

    now = datetime.now(timezone.utc)
    if user.email_otp_sent_at is not None:
        available_at = _utc(user.email_otp_sent_at) + EMAIL_OTP_RESEND_COOLDOWN
        if now < available_at:
            seconds_left = int((available_at - now).total_seconds()) + 1
            raise InvalidInput(detail=f"Please wait {seconds_left} seconds before requesting another code")

    target_email = user.pending_email or user.email
    _queue_email_verification(db, user, target_email)
    return {"message": f"A verification code was queued for {target_email}"}


@transactional
def request_email_change(
    db: Session,
    user: User,
    data: EmailChangeRequest,
) -> dict[str, str]:
    if not verify_password(data.current_password, user.password_hash):
        raise InvalidInput(detail="Current password is incorrect")

    new_email = str(data.email).strip().lower()
    if new_email == user.email.lower():
        raise InvalidInput(detail="The new email must be different from your current email")

    existing_user = user_repo.get_by_email(db, new_email)
    if existing_user is not None and existing_user.user_id != user.user_id:
        raise InvalidInput(detail="Email address is already in use")

    pending_user = user_repo.get_by_pending_email(db, new_email)
    if pending_user is not None and pending_user.user_id != user.user_id:
        raise InvalidInput(detail="Email address is already pending verification")

    user_repo.update(db, user, {"pending_email": new_email})
    _queue_email_verification(db, user, new_email)
    return {"message": f"A verification code was queued for {new_email}"}


@transactional
def verify_email(
    db: Session,
    user: User,
    data: EmailVerificationInput,
) -> UserOut | dict[str, str]:
    if not user.email_otp_hash or not user.email_otp_expires_at:
        raise InvalidInput(detail="Request a verification code before submitting one")

    now = datetime.now(timezone.utc)
    if now > _utc(user.email_otp_expires_at):
        raise InvalidInput(detail="Verification code has expired. Request a new code")

    if not hmac.compare_digest(user.email_otp_hash, _otp_digest(user, data.code)):
        attempts = user.email_otp_attempts + 1
        updates: dict[str, int | datetime | str | None] = {"email_otp_attempts": attempts}
        if attempts >= EMAIL_OTP_MAX_ATTEMPTS:
            updates["email_otp_hash"] = None
            updates["email_otp_expires_at"] = None
        user_repo.update(db, user, updates)
        if attempts >= EMAIL_OTP_MAX_ATTEMPTS:
            return {"error": "Too many incorrect codes. Request a new verification code."}
        return {"error": "Verification code is incorrect"}

    target_email = user.pending_email or user.email
    existing_user = user_repo.get_by_email(db, target_email)
    if existing_user is not None and existing_user.user_id != user.user_id:
        raise InvalidInput(detail="Email address is already in use")

    updated = user_repo.update(
        db,
        user,
        {
            "email": target_email,
            "email_verified": True,
            "pending_email": None,
            "email_otp_hash": None,
            "email_otp_expires_at": None,
            "email_otp_sent_at": None,
        },
    )
    return to_user_dto(updated)


def resolve_session_user(db: Session, token: str) -> User:
    """Resolve an authenticated actor independently of cookies or HTTP requests."""
    from jwt.exceptions import InvalidTokenError
    from app.core.security import decode_access_token
    from app.core.errors import NotFound

    try:
        subject = decode_access_token(token)
    except InvalidTokenError as exc:
        raise AuthenticationFailed(detail="Invalid token") from exc
    user = user_repo.get_by_id(db, subject)
    if user is None:
        raise NotFound(detail="User not found")
    if not user.is_active:
        raise InvalidInput(detail="Inactive user")
    return user
