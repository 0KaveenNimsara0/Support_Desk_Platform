"""
Ticket Routes - CRUD operations for support tickets.
Allows customers to create and view tickets, and support/admin staff to manage tickets.
"""
from fastapi import APIRouter, BackgroundTasks, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.services.ticket_service import submit_ticket, read_ticket, search_tickets, edit_ticket
from app.services.message_service import submit_message
from app.schemas.ticket_schema import TicketCreate, TicketUpdate, TicketOut, TicketListOut
from app.schemas.message_schema import MessageCreate, MessageOut
from app.models.user import User

router = APIRouter(prefix="/api/tickets", tags=["Tickets"])


@router.post("/", response_model=TicketOut, status_code=201)
def create_new_ticket(
    background_tasks: BackgroundTasks,
    ticket_in: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Customer")),
):
    """
    Create a new support ticket (Customer role only).
    """
    return submit_ticket(db, current_user, ticket_in, background_tasks)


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
    return search_tickets(
        db, current_user, skip=skip, limit=limit,
        status_id=status_id, category_id=category_id,
        priority_id=priority_id, search=search,
    )



@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get full ticket details including message history.
    """
    return read_ticket(db, ticket_id, current_user)


@router.patch("/{ticket_id}", response_model=TicketOut)
def update_existing_ticket(
    background_tasks: BackgroundTasks,
    ticket_id: int,
    ticket_in: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """
    Update ticket properties like category, priority, status, or assignment (Support/Admin only).
    """
    return edit_ticket(db, ticket_id, current_user, ticket_in, background_tasks)


@router.post("/{ticket_id}/messages", response_model=MessageOut, status_code=201)
def create_message(
    background_tasks: BackgroundTasks,
    ticket_id: int,
    msg_in: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Add a message to a ticket conversation.
    Customers can only message their own non-closed tickets.
    """
    return submit_message(db, ticket_id, current_user, msg_in, background_tasks)
