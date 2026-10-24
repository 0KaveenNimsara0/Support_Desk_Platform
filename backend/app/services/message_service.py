"""
Message Service - Business logic for ticket conversations.
Enforces ticket access rules and prevents messages on closed tickets.
"""

from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.repositories import message_repo, ticket_repo
from app.models.ticket_message import TicketMessage
from app.models.user import User
from app.schemas.message_schema import MessageCreate, MessageOut
from app.mappers.response_mapper import to_message_dto


def add_message(db: Session, ticket_id: int, user: User, message: str) -> TicketMessage:
    """
    Append a new message to a ticket conversation.
    Ensures customers can only post to their own tickets, and rejects posts to closed tickets.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    # Customers can only post to their own tickets
    if user.role.role_name == "Customer" and ticket.customer_id != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to add message to this ticket",
        )

    # Customers cannot post to closed tickets
    if user.role.role_name == "Customer" and ticket.status.status_name == "Closed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot reply to a closed ticket",
        )

    return message_repo.create(
        db,
        ticket_id=ticket_id,
        sender_id=user.user_id,
        message=message,
    )


def get_messages(db: Session, ticket_id: int, user: User) -> list[TicketMessage]:
    """
    Retrieve message history for a ticket, with access control checks.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    # Validate access
    if user.role.role_name == "Customer" and ticket.customer_id != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view messages",
        )

    return message_repo.get_by_ticket(db, ticket_id)


def submit_message(db: Session, ticket_id: int, user: User, data: MessageCreate) -> MessageOut:
    return to_message_dto(add_message(db, ticket_id, user, data.message))
