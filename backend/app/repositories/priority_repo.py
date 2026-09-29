from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import TicketPriority

def get_all(db: Session) -> list[TicketPriority]:
    """Get all ticket priorities."""
    stmt = select(TicketPriority)
    return list(db.scalars(stmt).all())

def get_by_id(db: Session, priority_id: int) -> TicketPriority | None:
    """Get a ticket priority by its ID."""
    stmt = select(TicketPriority).where(TicketPriority.priority_id == priority_id)
    return db.scalars(stmt).first()
