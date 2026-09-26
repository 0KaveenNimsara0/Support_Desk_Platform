from sqlalchemy import BigInteger, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.database import Base

if TYPE_CHECKING:
    from app.models.ai_insight import AIInsight


class Sentiment(Base):
    __tablename__ = "sentiments"

    sentiment_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    sentiment_name: Mapped[str] = mapped_column(
        String(20),
        unique=True,
        nullable=False
    )

    # Relationships
    ai_insights: Mapped[List["AIInsight"]] = relationship(
        "AIInsight",
        back_populates="sentiment"
    )
