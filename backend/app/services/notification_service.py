import uuid

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import NotFound
from app.db.unit_of_work import transactional
from app.mappers.response_mapper import to_notification_dto
from app.models.notification_job import NotificationJob
from app.models.tickets import Ticket
from app.models.user import User
from app.repositories import notification_repo, user_repo
from app.schemas.notification_schema import NotificationListOut, NotificationOut


def notify_ticket_event(
    db: Session,
    ticket: Ticket,
    actor: User,
    event_type: str,
    title: str,
    message: str,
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

    if event_type != "ticket_created":
        recipients.pop(actor.user_id, None)

    email_message = (
        f"Hello,\n\n{message}\n\n"
        f"View ticket #{ticket.ticket_id}: "
        f"{settings.FRONTEND_BASE_URL.rstrip('/')}/tickets/{ticket.ticket_id}\n"
    )
    jobs = [
        NotificationJob(
            recipient_id=recipient.user_id,
            ticket_id=ticket.ticket_id,
            event_type=event_type,
            title=title,
            message=message,
            email_message=email_message,
            recipient_email=recipient.email,
        )
        for recipient in recipients.values()
    ]
    notification_repo.enqueue_many(db, jobs)


def enqueue_email(
    db: Session,
    user: User,
    recipient_email: str,
    event_type: str,
    subject: str,
    body: str,
) -> None:
    notification_repo.enqueue_many(
        db,
        [
            NotificationJob(
                recipient_id=user.user_id,
                ticket_id=None,
                event_type=event_type,
                title=subject,
                message=subject,
                email_message=body,
                recipient_email=recipient_email,
                creates_notification=False,
            )
        ],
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
