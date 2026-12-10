from datetime import datetime, timezone
import uuid

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models.notification import Notification


def create_many(db: Session, notifications: list[Notification]) -> None:
    db.add_all(notifications)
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
