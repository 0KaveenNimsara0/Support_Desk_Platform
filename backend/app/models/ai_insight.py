from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import BigInteger, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base

if TYPE_CHECKING:
    from app.models.tickets import Ticket
    from app.models.ticketCategory import TicketCategory
    from app.models.ticketPrioritey import TicketPriority
    from app.models.sentiments import Sentiment


class AIInsight(Base):
    __tablename__ = "ai_insights"

    insight_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    ticket_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("tickets.ticket_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    summary: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    suggested_category_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey("ticket_categories.category_id"),
        nullable=True
    )

    suggested_priority_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey("ticket_priorities.priority_id"),
        nullable=True
    )

    sentiment_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey("sentiments.sentiment_id"),
        nullable=True
    )

    suggestion_reason: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    draft_reply: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    provider_name: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )

    model_name: Mapped[Optional[str]] = mapped_column(
        String(150),
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # Relationships
    ticket: Mapped["Ticket"] = relationship("Ticket", back_populates="ai_insights")
    suggested_category: Mapped[Optional["TicketCategory"]] = relationship(
        "TicketCategory",
        back_populates="suggested_insights"
    )
    suggested_priority: Mapped[Optional["TicketPriority"]] = relationship(
        "TicketPriority",
        back_populates="suggested_insights"
    )
    sentiment: Mapped[Optional["Sentiment"]] = relationship(
        "Sentiment",
        back_populates="ai_insights"
    )
