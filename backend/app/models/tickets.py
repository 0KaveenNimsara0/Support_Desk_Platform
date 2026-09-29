import uuid
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import BigInteger, String, Text, ForeignKey, DateTime, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.ticketCategory import TicketCategory
    from app.models.ticketPrioritey import TicketPriority
    from app.models.ticketStatus import TicketStatus
    from app.models.ticket_message import TicketMessage
    from app.models.ai_insight import AIInsight


class Ticket(Base):
    __tablename__ = "tickets"

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    customer_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    category_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("ticket_categories.category_id"),
        nullable=False,
        index=True
    )

    priority_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("ticket_priorities.priority_id"),
        nullable=False,
        index=True
    )

    status_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("ticket_statuses.status_id"),
        nullable=False,
        index=True
    )

    assigned_to: Mapped[Optional[uuid.UUID]] = mapped_column(
        Uuid,
        ForeignKey("users.user_id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    # Relationships
    customer: Mapped["User"] = relationship(
        "User",
        foreign_keys=[customer_id],
        back_populates="created_tickets"
    )
    assigned_agent: Mapped[Optional["User"]] = relationship(
        "User",
        foreign_keys=[assigned_to],
        back_populates="assigned_tickets"
    )
    category: Mapped["TicketCategory"] = relationship(
        "TicketCategory",
        back_populates="tickets"
    )
    priority: Mapped["TicketPriority"] = relationship(
        "TicketPriority",
        back_populates="tickets"
    )
    status: Mapped["TicketStatus"] = relationship(
        "TicketStatus",
        back_populates="tickets"
    )
    messages: Mapped[List["TicketMessage"]] = relationship(
        "TicketMessage",
        back_populates="ticket",
        cascade="all, delete-orphan"
    )
    ai_insights: Mapped[List["AIInsight"]] = relationship(
        "AIInsight",
        back_populates="ticket",
        cascade="all, delete-orphan"
    )
