from sqlalchemy import BigInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.database import Base

if TYPE_CHECKING:
    from app.models.tickets import Ticket


class TicketStatus(Base):
    __tablename__ = "ticket_statuses"

    status_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    status_name: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False
    )

    # Relationships
    tickets: Mapped[List["Ticket"]] = relationship("Ticket", back_populates="status")