from sqlalchemy import BigInteger, String, ForeignKey, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING

from app.database import Base

if TYPE_CHECKING:
    from app.models.knowledge_article import KnowledgeArticle

# Association Table for Many-to-Many relation between KnowledgeArticle and Tag
knowledge_article_tags = Table(
    "knowledge_article_tags",
    Base.metadata,
    Column("article_id", BigInteger, ForeignKey("knowledge_articles.article_id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", BigInteger, ForeignKey("tags.tag_id", ondelete="CASCADE"), primary_key=True),
)


class Tag(Base):
    __tablename__ = "tags"

    tag_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True
    )

    tag_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )

    # Relationships
    articles: Mapped[List["KnowledgeArticle"]] = relationship(
        "KnowledgeArticle",
        secondary=knowledge_article_tags,
        back_populates="tags"
    )
