"""
Ticket Service - Business logic for ticket CRUD operations.
Enforces role-based data isolation and validates ticket status/category/priority references.
"""
from app.db.unit_of_work import transactional
from app.core.errors import AccessDenied, InternalFailure, InvalidInput, NotFound
import uuid
from sqlalchemy.orm import Session
from app.repositories import ticket_repo, category_repo, priority_repo, status_repo, user_repo
from app.models.tickets import Ticket
from app.models.user import User
from app.schemas.ticket_schema import TicketCreate, TicketUpdate, TicketOut, TicketListOut
from app.mappers.response_mapper import to_ticket_dto
from app.services.notification_service import notify_ticket_event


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
    customer = user_repo.get_by_id(db, customer_id)
    if customer is not None and customer.role.role_name == "Customer" and not customer.email_verified:
        raise AccessDenied(detail="Verify your email address before creating tickets")

    # Validate category exists
    if not category_repo.get_by_id(db, category_id):
        raise InvalidInput(detail="Invalid category ID",
        )

    # Validate priority exists
    if not priority_repo.get_by_id(db, priority_id):
        raise InvalidInput(detail="Invalid priority ID",
        )

    # Every new ticket starts as 'Open'
    open_status = status_repo.get_by_name(db, "Open")
    if not open_status:
        raise InternalFailure(detail="Default 'Open' status not found. Run the seed script.",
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
        raise NotFound(detail="Ticket not found",
        )

    role_name = user.role.role_name
    if role_name == "Customer" and ticket.customer_id != user.user_id:
        raise AccessDenied(detail="Not authorized to view this ticket",
        )
    if role_name == "Support" and ticket.assigned_to != user.user_id:
        raise NotFound(detail="Ticket not found")
    if role_name not in ("Customer", "Support", "Admin"):
        raise AccessDenied(detail="Not authorized to view this ticket")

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
    if user.role.role_name == "Support":
        return ticket_repo.get_all(
            db, assigned_to=user.user_id, skip=skip, limit=limit,
            status_id=status_id, category_id=category_id,
            priority_id=priority_id, search=search,
        )
    if user.role.role_name == "Admin":
        return ticket_repo.get_all(
            db, skip=skip, limit=limit,
            status_id=status_id, category_id=category_id,
            priority_id=priority_id, search=search,
        )
    return [], 0


def update_ticket(
    db: Session,
    ticket_id: int,
    user: User,
    updates: dict,
) -> Ticket:
    """
    Update ticket fields (Support/Admin only).
    Validates referenced foreign keys prior to saving changes.
    """
    ticket = ticket_repo.get_by_id(db, ticket_id)
    if not ticket:
        raise NotFound(detail="Ticket not found",
        )

    role_name = user.role.role_name
    if role_name == "Support":
        if ticket.assigned_to != user.user_id:
            raise NotFound(detail="Ticket not found")
        if "assigned_to" in updates:
            raise AccessDenied(detail="Only admins can assign support agents")
    elif role_name != "Admin":
        raise AccessDenied(detail="Not authorized to update this ticket")

    # Validate referenced IDs if they are being updated
    for field in ("category_id", "priority_id", "status_id"):
        if field in updates and updates[field] is None:
            raise InvalidInput(detail=f"{field} cannot be null")

    if updates.get("assigned_to") is not None:
        agent = user_repo.get_by_id(db, updates["assigned_to"])
        if not agent or not agent.is_active or agent.role.role_name != "Support":
            raise InvalidInput(detail="Assignee must be an active support agent")

    if "category_id" in updates and updates["category_id"] is not None:
        if not category_repo.get_by_id(db, updates["category_id"]):
            raise InvalidInput(detail="Invalid category ID")

    if "priority_id" in updates and updates["priority_id"] is not None:
        if not priority_repo.get_by_id(db, updates["priority_id"]):
            raise InvalidInput(detail="Invalid priority ID")

    if "status_id" in updates and updates["status_id"] is not None:
        if not status_repo.get_by_id(db, updates["status_id"]):
            raise InvalidInput(detail="Invalid status ID")

    old_values = {
        "category_id": ticket.category_id,
        "category_name": ticket.category.category_name,
        "priority_id": ticket.priority_id,
        "priority_name": ticket.priority.priority_name,
        "status_id": ticket.status_id,
        "status_name": ticket.status.status_name,
        "assigned_to": ticket.assigned_to,
    }
    updated_ticket = ticket_repo.update(db, ticket, **updates)

    if "assigned_to" in updates and old_values["assigned_to"] != updated_ticket.assigned_to:
        assignee = (
            user_repo.get_by_id(db, updated_ticket.assigned_to)
            if updated_ticket.assigned_to is not None
            else None
        )
        assigned_name = assignee.name if assignee else "the support team"
        notify_ticket_event(
            db,
            updated_ticket,
            user,
            "assignment_changed",
            f"Ticket #{ticket_id} assignment changed",
            f"Ticket #{ticket_id} ({ticket.title}) was assigned to {assigned_name}.",
        )

    changes = []
    for field, repo, name_field, label in (
        ("status_id", status_repo, "status_name", "Status"),
        ("priority_id", priority_repo, "priority_name", "Priority"),
        ("category_id", category_repo, "category_name", "Category"),
    ):
        if field in updates and old_values[field] != getattr(updated_ticket, field):
            new_lookup = repo.get_by_id(db, getattr(updated_ticket, field))
            changes.append(f"{label}: {old_values[name_field]} -> {getattr(new_lookup, name_field)}")

    if changes:
        notify_ticket_event(
            db,
            updated_ticket,
            user,
            "ticket_updated",
            f"Ticket #{ticket_id} updated",
            f"Ticket #{ticket_id} ({ticket.title}) changed. {'; '.join(changes)}.",
        )

    return updated_ticket


@transactional
def submit_ticket(
    db: Session,
    user: User,
    data: TicketCreate,
) -> TicketOut:
    ticket = create_ticket(db, customer_id=user.user_id, **data.model_dump())
    notify_ticket_event(
        db,
        ticket,
        user,
        "ticket_created",
        f"New ticket #{ticket.ticket_id}",
        f"{user.name} created ticket #{ticket.ticket_id}: {ticket.title}.",
    )
    return to_ticket_dto(ticket)


def read_ticket(db: Session, ticket_id: int, user: User) -> TicketOut:
    return to_ticket_dto(get_ticket(db, ticket_id, user))


def search_tickets(db: Session, user: User, *, skip: int = 0, limit: int = 50,
                   status_id: int | None = None, category_id: int | None = None,
                   priority_id: int | None = None, search: str | None = None) -> TicketListOut:
    tickets, total = list_tickets(db, user, skip=skip, limit=limit, status_id=status_id,
        category_id=category_id, priority_id=priority_id, search=search)
    return TicketListOut(tickets=[to_ticket_dto(ticket) for ticket in tickets], total=total)


@transactional
def edit_ticket(
    db: Session,
    ticket_id: int,
    user: User,
    data: TicketUpdate,
) -> TicketOut:
    return to_ticket_dto(
        update_ticket(
            db,
            ticket_id,
            user,
            data.model_dump(exclude_unset=True),
        )
    )
