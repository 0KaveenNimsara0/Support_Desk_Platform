import uuid
from typing import Any
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session, selectinload
from app.models import KnowledgeArticle, Tag


def create(
    db: Session,
    title: str,
    content: str,
    created_by: uuid.UUID | str,
    tag_ids: list[int]
) -> KnowledgeArticle:
    """Create a new knowledge article."""
    if isinstance(created_by, str):
        created_by = uuid.UUID(created_by)

    new_article = KnowledgeArticle(
        title=title,
        content=content,
        created_by=created_by
    )

    if tag_ids:
        tags = db.scalars(select(Tag).where(Tag.tag_id.in_(tag_ids))).all()
        new_article.tags = list(tags)

    db.add(new_article)
    db.commit()
    db.refresh(new_article)
    return new_article


def get_by_id(db: Session, article_id: int) -> KnowledgeArticle | None:
    """Get article by ID with eager loading for tags and author."""
    stmt = select(KnowledgeArticle).where(KnowledgeArticle.article_id == article_id).options(
        selectinload(KnowledgeArticle.tags),
        selectinload(KnowledgeArticle.author)
    )
    return db.scalars(stmt).first()


def get_all(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: str | None = None,
    tag_id: int | None = None
) -> tuple[list[KnowledgeArticle], int]:
    """Get all knowledge articles with optional search and tag filters."""
    stmt = select(KnowledgeArticle)
    count_stmt = select(func.count()).select_from(KnowledgeArticle)

    if search:
        search_filter = or_(
            KnowledgeArticle.title.ilike(f"%{search}%"),
            KnowledgeArticle.content.ilike(f"%{search}%")
        )
        stmt = stmt.where(search_filter)
        count_stmt = count_stmt.where(search_filter)

    if tag_id is not None:
        stmt = stmt.join(KnowledgeArticle.tags).where(Tag.tag_id == tag_id)
        count_stmt = count_stmt.join(KnowledgeArticle.tags).where(Tag.tag_id == tag_id)

    stmt = stmt.options(
        selectinload(KnowledgeArticle.tags),
        selectinload(KnowledgeArticle.author)
    )

    total = db.scalar(count_stmt) or 0
    stmt = stmt.offset(skip).limit(limit)
    articles = list(db.scalars(stmt).all())

    return articles, total


def update(
    db: Session,
    article: KnowledgeArticle,
    title: str | None = None,
    content: str | None = None,
    tag_ids: list[int] | None = None
) -> KnowledgeArticle:
    """Update an existing knowledge article."""
    if title is not None:
        article.title = title
    if content is not None:
        article.content = content
    if tag_ids is not None:
        tags = db.scalars(select(Tag).where(Tag.tag_id.in_(tag_ids))).all()
        article.tags = list(tags)

    db.commit()
    db.refresh(article)
    return article


def delete(db: Session, article: KnowledgeArticle) -> None:
    """Delete a knowledge article."""
    db.delete(article)
    db.commit()


def search_by_keywords(db: Session, keywords: list[str], *, limit: int) -> list[KnowledgeArticle]:
    """Search knowledge articles by a list of keywords for AI context."""
    if not keywords:
        return []

    conditions = []
    for kw in keywords:
        conditions.append(KnowledgeArticle.title.ilike(f"%{kw}%"))
        conditions.append(KnowledgeArticle.content.ilike(f"%{kw}%"))

    stmt = select(KnowledgeArticle).where(or_(*conditions)).limit(limit)
    return list(db.scalars(stmt).all())
