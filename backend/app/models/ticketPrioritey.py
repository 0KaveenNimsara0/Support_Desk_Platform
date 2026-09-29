from sqlalchemy import BigInteger, String, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.database import Base

if TYPE_CHECKING:
    from app.models.tickets import Ticket
    from app.models.ai_insight import AIInsight


class TicketPriority(Base):
    __tablename__ = "ticket_priorities"

    priority_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    priority_name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False
    )

    priority_level: Mapped[int] = mapped_column(
        Integer,
        unique=True,
        nullable=False
    )

    # Relationships
    tickets: Mapped[List["Ticket"]] = relationship("Ticket", back_populates="priority")
    suggested_insights: Mapped[List["AIInsight"]] = relationship(
        "AIInsight",
        back_populates="suggested_priority"
    )
