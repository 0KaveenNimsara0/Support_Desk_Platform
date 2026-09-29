from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import TicketStatus

def get_all(db: Session) -> list[TicketStatus]:
    """Get all ticket statuses."""
    stmt = select(TicketStatus)
    return list(db.scalars(stmt).all())

def get_by_id(db: Session, status_id: int) -> TicketStatus | None:
    """Get a ticket status by its ID."""
    stmt = select(TicketStatus).where(TicketStatus.status_id == status_id)
    return db.scalars(stmt).first()

def get_by_name(db: Session, name: str) -> TicketStatus | None:
    """Get a ticket status by its name."""
    stmt = select(TicketStatus).where(TicketStatus.status_name == name)
    return db.scalars(stmt).first()
