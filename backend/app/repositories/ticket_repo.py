import uuid
from typing import Any
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session, selectinload, joinedload
from app.models import Ticket, TicketMessage


def create(
    db: Session,
    customer_id: uuid.UUID | str,
    title: str,
    description: str,
    category_id: int,
    priority_id: int,
    status_id: int
) -> Ticket:
    """Create a new ticket."""
    if isinstance(customer_id, str):
        customer_id = uuid.UUID(customer_id)

    new_ticket = Ticket(
        customer_id=customer_id,
        title=title,
        description=description,
        category_id=category_id,
        priority_id=priority_id,
        status_id=status_id
    )
    db.add(new_ticket)
    db.flush()
    db.refresh(new_ticket)
    return new_ticket


def get_by_id(db: Session, ticket_id: int) -> Ticket | None:
    """Get ticket by ID, eagerly loading all relevant relationships."""
    stmt = select(Ticket).where(Ticket.ticket_id == ticket_id).options(
        joinedload(Ticket.customer),
        joinedload(Ticket.category),
        joinedload(Ticket.priority),
        joinedload(Ticket.status),
        joinedload(Ticket.assigned_agent),
        selectinload(Ticket.messages).joinedload(TicketMessage.sender)
    )
    return db.scalars(stmt).first()


def get_all(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    status_id: int | None = None,
    category_id: int | None = None,
    priority_id: int | None = None,
    search: str | None = None,
    customer_id: uuid.UUID | None = None,
) -> tuple[list[Ticket], int]:
    """Get all tickets with optional filtering, pagination, and total count."""
    stmt = select(Ticket)
    count_stmt = select(func.count()).select_from(Ticket)

    # Apply filters
    if customer_id is not None:
        stmt = stmt.where(Ticket.customer_id == customer_id)
        count_stmt = count_stmt.where(Ticket.customer_id == customer_id)
    if status_id is not None:
        stmt = stmt.where(Ticket.status_id == status_id)
        count_stmt = count_stmt.where(Ticket.status_id == status_id)
    if category_id is not None:
        stmt = stmt.where(Ticket.category_id == category_id)
        count_stmt = count_stmt.where(Ticket.category_id == category_id)
    if priority_id is not None:
        stmt = stmt.where(Ticket.priority_id == priority_id)
        count_stmt = count_stmt.where(Ticket.priority_id == priority_id)
    if search:
        search_filter = or_(
            Ticket.title.ilike(f"%{search}%"),
            Ticket.description.ilike(f"%{search}%")
        )
        stmt = stmt.where(search_filter)
        count_stmt = count_stmt.where(search_filter)

    # Eager load relationships for list view
    stmt = stmt.options(
        joinedload(Ticket.customer),
        joinedload(Ticket.category),
        joinedload(Ticket.priority),
        joinedload(Ticket.status),
        joinedload(Ticket.assigned_agent),
        selectinload(Ticket.messages).joinedload(TicketMessage.sender)
    )

    total = db.scalar(count_stmt) or 0

    stmt = stmt.order_by(Ticket.created_at.desc(), Ticket.ticket_id.desc()).offset(skip).limit(limit)
    tickets = list(db.scalars(stmt).all())

    return tickets, total


def get_by_customer(
    db: Session,
    customer_id: uuid.UUID | str,
    skip: int = 0,
    limit: int = 100
) -> tuple[list[Ticket], int]:
    """Get tickets belonging to a specific customer."""
    if isinstance(customer_id, str):
        customer_id = uuid.UUID(customer_id)

    stmt = select(Ticket).where(Ticket.customer_id == customer_id)
    count_stmt = select(func.count()).select_from(Ticket).where(Ticket.customer_id == customer_id)

    stmt = stmt.options(
        joinedload(Ticket.customer),
        joinedload(Ticket.category),
        joinedload(Ticket.priority),
        joinedload(Ticket.status),
        joinedload(Ticket.assigned_agent),
        selectinload(Ticket.messages).joinedload(TicketMessage.sender)
    )

    total = db.scalar(count_stmt) or 0
    stmt = stmt.offset(skip).limit(limit)
    tickets = list(db.scalars(stmt).all())

    return tickets, total


def update(db: Session, ticket: Ticket, **fields: Any) -> Ticket:
    """Update specific fields on a ticket."""
    for key, value in fields.items():
        if key == "assigned_to" and isinstance(value, str):
            value = uuid.UUID(value)
        if hasattr(ticket, key):
            setattr(ticket, key, value)

    db.flush()
    db.refresh(ticket)
    return ticket
