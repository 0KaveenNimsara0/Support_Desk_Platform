import uuid
from datetime import datetime
from typing import Optional, List, TYPE_CHECKING
from sqlalchemy import BigInteger, Integer, String, Text, Boolean, ForeignKey, DateTime, Uuid, true
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.role import Role
    from app.models.tickets import Ticket
    from app.models.ticket_message import TicketMessage
    from app.models.knowledge_article import KnowledgeArticle


class User(Base):
    __tablename__ = "users"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid.uuid4,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    email_verified: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=true(),
        nullable=False,
    )

    pending_email: Mapped[Optional[str]] = mapped_column(
        String(255),
        unique=True,
        nullable=True,
    )

    email_otp_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    email_otp_expires_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    email_otp_sent_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    email_otp_attempts: Mapped[int] = mapped_column(
        Integer,
        default=0,
        server_default="0",
        nullable=False,
    )

    password_hash: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    avatar_url: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    role_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("roles.role_id"),
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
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
    role: Mapped["Role"] = relationship("Role", back_populates="users")
    created_tickets: Mapped[List["Ticket"]] = relationship(
        "Ticket",
        foreign_keys="[Ticket.customer_id]",
        back_populates="customer"
    )
    assigned_tickets: Mapped[List["Ticket"]] = relationship(
        "Ticket",
        foreign_keys="[Ticket.assigned_to]",
        back_populates="assigned_agent"
    )
    sent_messages: Mapped[List["TicketMessage"]] = relationship(
        "TicketMessage",
        back_populates="sender"
    )
    authored_articles: Mapped[List["KnowledgeArticle"]] = relationship(
        "KnowledgeArticle",
        back_populates="author"
    )