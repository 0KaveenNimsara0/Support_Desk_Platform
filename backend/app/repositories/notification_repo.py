from datetime import datetime, timedelta, timezone
import uuid

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.notification_job import NotificationJob


def enqueue_many(db: Session, jobs: list[NotificationJob]) -> None:
    db.add_all(jobs)
    db.flush()


def get_job(db: Session, job_id: int) -> NotificationJob | None:
    return db.get(NotificationJob, job_id)


def get_notification_for_job(db: Session, job_id: int) -> Notification | None:
    statement = select(Notification).where(Notification.delivery_job_id == job_id)
    return db.scalars(statement).first()


def claim_next_job(db: Session) -> int | None:
    now = datetime.now(timezone.utc)
    stale_before = now - timedelta(minutes=5)
    db.execute(
        update(NotificationJob)
        .where(
            NotificationJob.status == "processing",
            NotificationJob.locked_at < stale_before,
        )
        .values(status="pending", locked_at=None)
    )
    statement = (
        select(NotificationJob)
        .where(
            NotificationJob.status == "pending",
            NotificationJob.available_at <= now,
        )
        .order_by(NotificationJob.created_at, NotificationJob.job_id)
        .limit(1)
        .with_for_update(skip_locked=True)
    )
    job = db.scalars(statement).first()
    if job is None:
        return None

    job.status = "processing"
    job.locked_at = now
    job.attempts += 1
    job.last_error = None
    job_id = job.job_id
    db.flush()
    return job_id


def complete_job(db: Session, job: NotificationJob) -> None:
    job.status = "completed"
    job.completed_at = datetime.now(timezone.utc)
    job.locked_at = None
    job.last_error = None
    job.email_message = ""
    db.flush()


def expire_job(db: Session, job: NotificationJob) -> None:
    job.status = "failed"
    job.completed_at = datetime.now(timezone.utc)
    job.locked_at = None
    job.last_error = "Verification code email expired before delivery."
    job.email_message = ""
    db.flush()


def retry_job(db: Session, job: NotificationJob, error: str, max_attempts: int) -> None:
    job.status = "failed" if job.attempts >= max_attempts else "pending"
    job.available_at = datetime.now(timezone.utc) + timedelta(
        seconds=min(2 ** job.attempts, 300)
    )
    job.locked_at = None
    job.last_error = error[:2000]
    if job.status == "failed":
        job.email_message = ""
    db.flush()


def create_notification_for_job(db: Session, job: NotificationJob) -> None:
    if job.creates_notification and job.ticket_id is not None and get_notification_for_job(db, job.job_id) is None:
        db.add(
            Notification(
                delivery_job_id=job.job_id,
                recipient_id=job.recipient_id,
                ticket_id=job.ticket_id,
                event_type=job.event_type,
                title=job.title,
                message=job.message,
            )
        )
        db.flush()


def list_for_recipient(db: Session, recipient_id: uuid.UUID, limit: int) -> list[Notification]:
    statement = (
        select(Notification)
        .where(Notification.recipient_id == recipient_id)
        .order_by(Notification.created_at.desc(), Notification.notification_id.desc())
        .limit(limit)
    )
    return list(db.scalars(statement).all())


def unread_count(db: Session, recipient_id: uuid.UUID) -> int:
    statement = select(func.count()).select_from(Notification).where(
        Notification.recipient_id == recipient_id,
        Notification.read_at.is_(None),
    )
    return db.scalar(statement) or 0


def get_for_recipient(
    db: Session,
    notification_id: int,
    recipient_id: uuid.UUID,
) -> Notification | None:
    statement = select(Notification).where(
        Notification.notification_id == notification_id,
        Notification.recipient_id == recipient_id,
    )
    return db.scalars(statement).first()


def mark_read(db: Session, notification: Notification) -> Notification:
    if notification.read_at is None:
        notification.read_at = datetime.now(timezone.utc)
        db.flush()
    return notification


def mark_all_read(db: Session, recipient_id: uuid.UUID) -> int:
    statement = (
        update(Notification)
        .where(
            Notification.recipient_id == recipient_id,
            Notification.read_at.is_(None),
        )
        .values(read_at=func.now())
    )
    result = db.execute(statement)
    return result.rowcount or 0
