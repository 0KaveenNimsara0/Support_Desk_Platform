"""
Message Service - Business logic for ticket conversations.
Enforces ticket access rules and prevents messages on closed tickets.
"""
from app.db.unit_of_work import transactional
from app.core.errors import AccessDenied, InvalidInput, NotFound
from sqlalchemy.orm import Session
from app.repositories import message_repo, ticket_repo
from app.models.ticket_message import TicketMessage
from app.models.user import User
from app.schemas.message_schema import MessageCreate, MessageOut
from app.mappers.response_mapper import to_message_dto
from app.services.notification_service import notify_ticket_event


def add_message(db: Session, ticket_id: int, user: User, message: str) -> TicketMessage:
    """
    Append a new message to a ticket conversation.
    Ensures customers can only post to their own tickets, and rejects posts to closed tickets.
    """
    if user.role.role_name == "Customer" and not user.email_verified:
        raise AccessDenied(detail="Verify your email address before replying to tickets")

    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise NotFound(detail="Ticket not found",
        )

    # Customers can only post to their own tickets
    if user.role.role_name == "Customer" and ticket.customer_id != user.user_id:
        raise AccessDenied(detail="Not authorized to add message to this ticket",
        )
    if user.role.role_name == "Support" and ticket.assigned_to != user.user_id:
        raise NotFound(detail="Ticket not found")
    if user.role.role_name not in ("Customer", "Support", "Admin"):
        raise AccessDenied(detail="Not authorized to add message to this ticket")

    # Customers cannot post to closed tickets
    if user.role.role_name == "Customer" and ticket.status.status_name == "Closed":
        raise InvalidInput(detail="Cannot reply to a closed ticket",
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
        raise NotFound(detail="Ticket not found",
        )

    # Validate access
    if user.role.role_name == "Customer" and ticket.customer_id != user.user_id:
        raise AccessDenied(detail="Not authorized to view messages",
        )
    if user.role.role_name == "Support" and ticket.assigned_to != user.user_id:
        raise NotFound(detail="Ticket not found")
    if user.role.role_name not in ("Customer", "Support", "Admin"):
        raise AccessDenied(detail="Not authorized to view messages")

    return message_repo.get_by_ticket(db, ticket_id)


@transactional
def submit_message(
    db: Session,
    ticket_id: int,
    user: User,
    data: MessageCreate,
) -> MessageOut:
    message = add_message(db, ticket_id, user, data.message)
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if ticket is None:
        raise NotFound(detail="Ticket not found")
    notify_ticket_event(
        db,
        ticket,
        user,
        "new_reply",
        f"New reply on ticket #{ticket_id}",
        f"{user.name} replied to ticket #{ticket_id}: {ticket.title}.",
    )
    return to_message_dto(message)
