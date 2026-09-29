from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Role

def get_by_name(db: Session, role_name: str) -> Role | None:
    """Retrieve a role by its name."""
    stmt = select(Role).where(Role.role_name == role_name)
    return db.scalars(stmt).first()

def get_all(db: Session) -> list[Role]:
    """Get all available roles."""
    stmt = select(Role)
    return list(db.scalars(stmt).all())

def get_by_id(db: Session, role_id: int) -> Role | None:
    """Retrieve a role by its ID."""
    stmt = select(Role).where(Role.role_id == role_id)
    return db.scalars(stmt).first()
