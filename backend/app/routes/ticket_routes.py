"""
Ticket Routes - CRUD operations for support tickets.
Allows customers to create and view tickets, and support/admin staff to manage tickets.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.services.ticket_service import create_ticket, get_ticket, list_tickets, update_ticket
from app.services.message_service import add_message
from app.schemas.ticket_schema import TicketCreate, TicketUpdate, TicketOut, TicketListOut
from app.schemas.message_schema import MessageCreate, MessageOut
from app.models.user import User

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


@router.post("/", response_model=TicketOut, status_code=201)
def create_new_ticket(
    ticket_in: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Customer")),
):
    """
    Create a new support ticket (Customer role only).
    """
    ticket = create_ticket(
        db,
        customer_id=current_user.user_id,
        title=ticket_in.title,
        description=ticket_in.description,
        category_id=ticket_in.category_id,
        priority_id=ticket_in.priority_id,
    )
    return _build_ticket_response(ticket)


@router.get("/", response_model=TicketListOut)
def get_all_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    status_id: Optional[int] = None,
    category_id: Optional[int] = None,
    priority_id: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List tickets based on the user's role.
    Customers see only their own tickets; Support and Admins see all tickets with optional filtering.
    """
    tickets, total = list_tickets(
        db, current_user, skip=skip, limit=limit,
        status_id=status_id, category_id=category_id,
        priority_id=priority_id, search=search,
    )
    return {
        "tickets": [_build_ticket_response(t) for t in tickets],
        "total": total,
    }


@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get full ticket details including message history.
    """
    ticket = get_ticket(db, ticket_id, current_user)
    return _build_ticket_response(ticket)


@router.patch("/{ticket_id}", response_model=TicketOut)
def update_existing_ticket(
    ticket_id: int,
    ticket_in: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """
    Update ticket properties like category, priority, status, or assignment (Support/Admin only).
    """
    updates = ticket_in.model_dump(exclude_unset=True)
    ticket = update_ticket(db, ticket_id, current_user, updates)
    return _build_ticket_response(ticket)


@router.post("/{ticket_id}/messages", response_model=MessageOut, status_code=201)
def create_message(
    ticket_id: int,
    msg_in: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Add a message to a ticket conversation.
    Customers can only message their own non-closed tickets.
    """
    msg = add_message(db, ticket_id, current_user, msg_in.message)
    return {
        "message_id": msg.message_id,
        "ticket_id": msg.ticket_id,
        "sender_id": msg.sender_id,
        "sender_name": msg.sender.name,
        "message": msg.message,
        "created_at": msg.created_at,
    }


def _build_ticket_response(ticket) -> dict:
    """
    Build a TicketOut response dictionary from a Ticket model,
    flattening relational fields for the client.
    """
    messages = []
    if hasattr(ticket, 'messages') and ticket.messages:
        messages = [
            {
                "message_id": m.message_id,
                "ticket_id": m.ticket_id,
                "sender_id": m.sender_id,
                "sender_name": m.sender.name if m.sender else "Unknown",
                "message": m.message,
                "created_at": m.created_at,
            }
            for m in sorted(ticket.messages, key=lambda x: x.created_at)
        ]

    return {
        "ticket_id": ticket.ticket_id,
        "title": ticket.title,
        "description": ticket.description,
        "customer_name": ticket.customer.name if ticket.customer else "Unknown",
        "category_name": ticket.category.category_name if ticket.category else "Unknown",
        "priority_name": ticket.priority.priority_name if ticket.priority else "Unknown",
        "status_name": ticket.status.status_name if ticket.status else "Unknown",
        "assigned_to_name": ticket.assigned_agent.name if ticket.assigned_agent else None,
        "messages": messages,
        "created_at": ticket.created_at,
        "updated_at": ticket.updated_at,
    }
