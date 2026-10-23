"""
Ticket Routes - CRUD operations for support tickets.
Allows customers to create and view tickets, and support/admin staff to manage tickets.
"""
from app.schemas.mappers import to_message_dto
from app.schemas.mappers import to_ticket_dto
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
    return to_ticket_dto(ticket)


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
        "tickets": [to_ticket_dto(t) for t in tickets],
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
    return to_ticket_dto(ticket)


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
    return to_ticket_dto(ticket)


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
    return to_message_dto(msg)
