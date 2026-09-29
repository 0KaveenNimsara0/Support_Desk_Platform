from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import TicketCategory

def get_all(db: Session) -> list[TicketCategory]:
    """Get all ticket categories."""
    stmt = select(TicketCategory)
    return list(db.scalars(stmt).all())

def get_by_id(db: Session, category_id: int) -> TicketCategory | None:
    """Get a ticket category by its ID."""
    stmt = select(TicketCategory).where(TicketCategory.category_id == category_id)
    return db.scalars(stmt).first()

def get_by_name(db: Session, name: str) -> TicketCategory | None:
    """Get a ticket category by its name."""
    stmt = select(TicketCategory).where(TicketCategory.category_name == name)
    return db.scalars(stmt).first()
