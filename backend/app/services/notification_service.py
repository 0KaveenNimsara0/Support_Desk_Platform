import uuid
from typing import Any, Callable, Protocol

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import NotFound
from app.db.unit_of_work import transactional
from app.mappers.response_mapper import to_notification_dto
from app.models.notification import Notification
from app.models.tickets import Ticket
from app.models.user import User
from app.repositories import notification_repo, user_repo
from app.schemas.notification_schema import NotificationListOut, NotificationOut
from app.services.email_service import send_notification_email


class NotificationTaskQueue(Protocol):
    def add_task(self, func: Callable[..., Any], *args: Any, **kwargs: Any) -> None: ...


def notify_ticket_event(
    db: Session,
    ticket: Ticket,
    actor: User,
    event_type: str,
    title: str,
    message: str,
    background_tasks: NotificationTaskQueue | None = None,
) -> None:
    customer = user_repo.get_by_id(db, ticket.customer_id)
    recipients: dict[uuid.UUID, User] = {}
    if customer and customer.is_active:
        recipients[customer.user_id] = customer

    assigned_agent = (
        user_repo.get_by_id(db, ticket.assigned_to)
        if ticket.assigned_to is not None
        else None
    )
    if (
        assigned_agent
        and assigned_agent.is_active
        and assigned_agent.role.role_name in ("Support", "Admin")
    ):
        recipients[assigned_agent.user_id] = assigned_agent
    else:
        for staff_member in user_repo.get_active_staff(db):
            recipients[staff_member.user_id] = staff_member

    recipients.pop(actor.user_id, None)
    notification_models = [
        Notification(
            recipient_id=recipient.user_id,
            ticket_id=ticket.ticket_id,
            event_type=event_type,
            title=title,
            message=message,
        )
        for recipient in recipients.values()
    ]
    notification_repo.create_many(db, notification_models)

    if background_tasks is not None:
        email_recipients = dict(recipients)
        if event_type == "ticket_created" and customer and customer.is_active:
            email_recipients[customer.user_id] = customer
        body = (
            f"Hello,\n\n{message}\n\n"
            f"View ticket #{ticket.ticket_id}: "
            f"{settings.FRONTEND_BASE_URL.rstrip('/')}/tickets/{ticket.ticket_id}\n"
        )
        for recipient in email_recipients.values():
            background_tasks.add_task(
                send_notification_email,
                recipient.email,
                title,
                body,
            )


def list_notifications(db: Session, user: User, limit: int = 20) -> NotificationListOut:
    notifications = notification_repo.list_for_recipient(db, user.user_id, limit)
    return NotificationListOut(
        notifications=[to_notification_dto(item) for item in notifications],
        unread_count=notification_repo.unread_count(db, user.user_id),
    )


@transactional
def mark_notification_read(
    db: Session,
    user: User,
    notification_id: int,
) -> NotificationOut:
    notification = notification_repo.get_for_recipient(db, notification_id, user.user_id)
    if notification is None:
        raise NotFound(detail="Notification not found")
    return to_notification_dto(notification_repo.mark_read(db, notification))


@transactional
def mark_all_notifications_read(db: Session, user: User) -> int:
    return notification_repo.mark_all_read(db, user.user_id)
