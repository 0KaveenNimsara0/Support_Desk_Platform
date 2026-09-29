from sqlalchemy import BigInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.database import Base

if TYPE_CHECKING:
    from app.models.tickets import Ticket
    from app.models.ai_insight import AIInsight


class TicketCategory(Base):
    __tablename__ = "ticket_categories"

    category_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    category_name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    # Relationships
    tickets: Mapped[List["Ticket"]] = relationship("Ticket", back_populates="category")
    suggested_insights: Mapped[List["AIInsight"]] = relationship(
        "AIInsight",
        back_populates="suggested_category"
    )