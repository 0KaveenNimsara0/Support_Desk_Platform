"""
Ticket Schemas - Validate ticket create/update requests and format responses.
"""
import uuid
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from typing import Optional, List

from app.schemas.message_schema import MessageOut


class TicketCreate(BaseModel):
    """
    Schema for creating a new support ticket.
    """
    title: str = Field(..., min_length=5, max_length=200, description="Brief summary of the issue")
    description: str = Field(..., min_length=10, description="Detailed description of the problem")
    category_id: int = Field(..., description="Category ID (Billing, Technical, etc.)")
    priority_id: int = Field(..., description="Priority ID (Low, Medium, High, Urgent)")


class TicketUpdate(BaseModel):
    """
    Schema for Support and Admin roles to update ticket properties.
    All fields are optional.
    """
    category_id: Optional[int] = None
    priority_id: Optional[int] = None
    status_id: Optional[int] = None
    assigned_to: Optional[uuid.UUID] = None


class TicketOut(BaseModel):
    """
    Schema for returning ticket details to the client.
    """
    ticket_id: int
    title: str
    description: str
    customer_name: str
    category_name: str
    priority_name: str
    status_name: str
    assigned_to: Optional[uuid.UUID] = None
    assigned_to_name: Optional[str] = None
    messages: List[MessageOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TicketListOut(BaseModel):
    """
    Schema for a paginated list of tickets along with the total count.
    """
    tickets: List[TicketOut]
    total: int
