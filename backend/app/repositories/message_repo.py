import uuid
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import TicketMessage


def create(
    db: Session,
    ticket_id: int,
    sender_id: uuid.UUID | str,
    message: str
) -> TicketMessage:
    """Add a new message to a ticket."""
    if isinstance(sender_id, str):
        sender_id = uuid.UUID(sender_id)

    new_message = TicketMessage(
        ticket_id=ticket_id,
        sender_id=sender_id,
        message=message
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message


def get_by_ticket(db: Session, ticket_id: int) -> list[TicketMessage]:
    """Get all messages for a specific ticket, ordered by creation time."""
    stmt = select(TicketMessage).where(TicketMessage.ticket_id == ticket_id).order_by(TicketMessage.created_at.asc())
    return list(db.scalars(stmt).all())
