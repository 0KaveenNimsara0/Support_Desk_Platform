"""
Ticket Service - Business logic for ticket CRUD operations.
Enforces role-based data isolation and validates ticket status/category/priority references.
"""

import uuid
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.repositories import ticket_repo, category_repo, priority_repo, status_repo, user_repo
from app.models.tickets import Ticket
from app.models.user import User
from app.schemas.ticket_schema import TicketCreate, TicketUpdate, TicketOut, TicketListOut
from app.mappers.response_mapper import to_ticket_dto


def create_ticket(
    db: Session,
    customer_id: uuid.UUID | str,
    title: str,
    description: str,
    category_id: int,
    priority_id: int,
) -> Ticket:
    """
    Create a new ticket for a customer.
    Validates category and priority, and initializes status to 'Open'.
    """
    # Validate category exists
    if not category_repo.get_by_id(db, category_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid category ID",
        )

    # Validate priority exists
    if not priority_repo.get_by_id(db, priority_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid priority ID",
        )

    # Every new ticket starts as 'Open'
    open_status = status_repo.get_by_name(db, "Open")
    if not open_status:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Default 'Open' status not found. Run the seed script.",
        )

    return ticket_repo.create(
        db,
        customer_id=customer_id,
        title=title,
        description=description,
        category_id=category_id,
        priority_id=priority_id,
        status_id=open_status.status_id,
    )


def get_ticket(db: Session, ticket_id: int, user: User) -> Ticket:
    """
    Get a ticket by ID with role-based access control.
    Customers can only view their own tickets; staff can view all tickets.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    # Customers can only view their own tickets
    if user.role.role_name == "Customer" and ticket.customer_id != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this ticket",
        )

    return ticket


def list_tickets(
    db: Session,
    user: User,
    skip: int = 0,
    limit: int = 50,
    status_id: int | None = None,
    category_id: int | None = None,
    priority_id: int | None = None,
    search: str | None = None,
) -> tuple[list[Ticket], int]:
    """
    List tickets filtered by the user's role.
    Customers receive only their tickets. Support and Admins can query all tickets.
    """
    if user.role.role_name == "Customer":
        return ticket_repo.get_all(
            db, customer_id=user.user_id, skip=skip, limit=limit,
            status_id=status_id, category_id=category_id,
            priority_id=priority_id, search=search,
        )
    else:
        return ticket_repo.get_all(
            db, skip=skip, limit=limit,
            status_id=status_id, category_id=category_id,
            priority_id=priority_id, search=search,
        )


def update_ticket(
    db: Session, ticket_id: int, user: User, updates: dict
) -> Ticket:
    """
    Update ticket fields (Support/Admin only).
    Validates referenced foreign keys prior to saving changes.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found",
        )

    # Validate referenced IDs if they are being updated
    for field in ("category_id", "priority_id", "status_id"):
        if field in updates and updates[field] is None:
            raise HTTPException(status_code=400, detail=f"{field} cannot be null")

    if updates.get("assigned_to") is not None:
        agent = user_repo.get_by_id(db, updates["assigned_to"])
        if not agent or not agent.is_active or agent.role.role_name not in ("Support", "Admin"):
            raise HTTPException(status_code=400, detail="Assignee must be an active support or admin user")

    if "category_id" in updates and updates["category_id"] is not None:
        if not category_repo.get_by_id(db, updates["category_id"]):
            raise HTTPException(status_code=400, detail="Invalid category ID")

    if "priority_id" in updates and updates["priority_id"] is not None:
        if not priority_repo.get_by_id(db, updates["priority_id"]):
            raise HTTPException(status_code=400, detail="Invalid priority ID")

    if "status_id" in updates and updates["status_id"] is not None:
        if not status_repo.get_by_id(db, updates["status_id"]):
            raise HTTPException(status_code=400, detail="Invalid status ID")

    return ticket_repo.update(db, ticket, **updates)


def submit_ticket(db: Session, user: User, data: TicketCreate) -> TicketOut:
    return to_ticket_dto(create_ticket(db, customer_id=user.user_id, **data.model_dump()))


def read_ticket(db: Session, ticket_id: int, user: User) -> TicketOut:
    return to_ticket_dto(get_ticket(db, ticket_id, user))


def search_tickets(db: Session, user: User, *, skip: int = 0, limit: int = 50,
                   status_id: int | None = None, category_id: int | None = None,
                   priority_id: int | None = None, search: str | None = None) -> TicketListOut:
    tickets, total = list_tickets(db, user, skip=skip, limit=limit, status_id=status_id,
        category_id=category_id, priority_id=priority_id, search=search)
    return TicketListOut(tickets=[to_ticket_dto(ticket) for ticket in tickets], total=total)


def edit_ticket(db: Session, ticket_id: int, user: User, data: TicketUpdate) -> TicketOut:
    return to_ticket_dto(update_ticket(db, ticket_id, user, data.model_dump(exclude_unset=True)))
