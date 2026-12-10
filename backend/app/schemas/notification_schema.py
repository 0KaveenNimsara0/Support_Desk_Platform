from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NotificationOut(BaseModel):
    notification_id: int
    ticket_id: int
    event_type: str
    title: str
    message: str
    created_at: datetime
    read_at: datetime | None

    model_config = ConfigDict(from_attributes=True)


class NotificationListOut(BaseModel):
    notifications: list[NotificationOut]
    unread_count: int
