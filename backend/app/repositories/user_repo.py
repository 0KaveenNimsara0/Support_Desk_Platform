import uuid
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload
from app.models import User
from app.models.role import Role


def get_by_id(db: Session, user_id: uuid.UUID | str) -> User | None:
    """Retrieve a user by their UUID."""
    if isinstance(user_id, str):
        try:
            user_id = uuid.UUID(user_id)
        except ValueError:
            return None
    stmt = select(User).options(joinedload(User.role)).where(User.user_id == user_id)
    return db.scalars(stmt).first()


def get_by_email(db: Session, email: str) -> User | None:
    """Retrieve a user by their email address."""
    stmt = select(User).options(joinedload(User.role)).where(func.lower(User.email) == email.strip().lower())
    return db.scalars(stmt).first()


def get_by_pending_email(db: Session, email: str) -> User | None:
    stmt = select(User).where(func.lower(User.pending_email) == email.strip().lower())
    return db.scalars(stmt).first()


def create(
    db: Session,
    name: str,
    email: str,
    password_hash: str,
    role_id: int,
    user_id: uuid.UUID | None = None,
    email_verified: bool = True,
    pending_email: str | None = None,
) -> User:
    """Create a new user with a generated UUID and save to database."""
    new_user = User(
        user_id=user_id or uuid.uuid4(),
        name=name,
        email=email,
        password_hash=password_hash,
        role_id=role_id,
        email_verified=email_verified,
        pending_email=pending_email,
    )
    db.add(new_user)
    db.flush()
    db.refresh(new_user)
    return new_user


def get_all(db: Session, skip: int = 0, limit: int = 100) -> list[User]:
    """Get a list of users with pagination."""
    stmt = select(User).options(joinedload(User.role)).offset(skip).limit(limit)
    return list(db.scalars(stmt).all())


def get_active_staff(db: Session) -> list[User]:
    stmt = (
        select(User)
        .join(User.role)
        .options(joinedload(User.role))
        .where(
            User.is_active.is_(True),
            Role.role_name.in_(("Support", "Admin")),
        )
    )
    return list(db.scalars(stmt).all())


def get_active_support_agents(db: Session) -> list[User]:
    stmt = (
        select(User)
        .join(User.role)
        .options(joinedload(User.role))
        .where(
            User.is_active.is_(True),
            Role.role_name == "Support",
        )
        .order_by(User.name, User.email)
    )
    return list(db.scalars(stmt).all())


def update(db: Session, user: User, updates: dict) -> User:
    """Update fields and flush; the application owns the transaction."""
    for field, value in updates.items():
        if hasattr(user, field):
            setattr(user, field, value)
    db.flush()
    db.refresh(user)
    return user
