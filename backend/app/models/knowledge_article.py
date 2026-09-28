import uuid
from datetime import datetime
from typing import List, TYPE_CHECKING
from sqlalchemy import BigInteger, String, Text, ForeignKey, DateTime, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base
from app.models.tag import knowledge_article_tags

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.tag import Tag


class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"

    article_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    content: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    created_by: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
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
    author: Mapped["User"] = relationship("User", back_populates="authored_articles")
    tags: Mapped[List["Tag"]] = relationship(
        "Tag",
        secondary=knowledge_article_tags,
        back_populates="articles"
    )
