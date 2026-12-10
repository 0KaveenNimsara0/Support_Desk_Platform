import uuid
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime


class MessageCreate(BaseModel):
    """
    Schema to append a new message to a ticket conversation.
    """
    message: str = Field(..., min_length=1, max_length=5000)


class MessageOut(BaseModel):
    """
    Schema for returning message details.
    """
    message_id: int
    ticket_id: int
    sender_id: uuid.UUID
    sender_name: str
    sender_role: str
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
