"""
Article Service - Business logic for Knowledge Base articles.
Provides CRUD operations and keyword search for contextual draft replies.
"""

from sqlalchemy.orm import Session
from app.schemas.common_schema import MessageResponse
from fastapi import HTTPException, status
from app.repositories import article_repo
from app.models.knowledge_article import KnowledgeArticle
from app.models.user import User
from app.schemas.article_schema import ArticleCreate, ArticleUpdate, ArticleOut, ArticleListOut
from app.mappers.response_mapper import to_article_dto


def create_article(
    db: Session, user: User, title: str, content: str, tag_ids: list[int] = None
) -> KnowledgeArticle:
    """
    Create a new knowledge article (Support and Admin roles only).
    """
    return article_repo.create(
        db,
        title=title,
        content=content,
        created_by=user.user_id,
        tag_ids=tag_ids or [],
    )


def list_articles(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    search: str = None,
    tag_id: int = None,
) -> tuple[list[KnowledgeArticle], int]:
    """
    List articles with optional keyword search and tag filtering.
    """
    return article_repo.get_all(db, skip=skip, limit=limit, search=search, tag_id=tag_id)


def get_article(db: Session, article_id: int) -> KnowledgeArticle:
    """
    Get a single Knowledge Base article by ID.
    """
    article = article_repo.get_by_id(db, article_id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Article not found",
        )
    return article


def update_article(
    db: Session, article_id: int, user: User, updates: dict
) -> KnowledgeArticle:
    """
    Update a Knowledge Base article's title, content, or tags (Support/Admin only).
    """
    article = article_repo.get_by_id(db, article_id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Article not found",
        )

    return article_repo.update(
        db,
        article,
        title=updates.get("title"),
        content=updates.get("content"),
        tag_ids=updates.get("tag_ids"),
    )


def delete_article(db: Session, article_id: int, user: User) -> MessageResponse:
    """
    Delete a Knowledge Base article (Support/Admin only).
    """
    article = article_repo.get_by_id(db, article_id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Article not found",
        )
    article_repo.delete(db, article)
    return MessageResponse(message="Article deleted successfully")


def publish_article(db: Session, user: User, data: ArticleCreate) -> ArticleOut:
    return to_article_dto(create_article(db, user, **data.model_dump()))


def read_article(db: Session, article_id: int) -> ArticleOut:
    return to_article_dto(get_article(db, article_id))


def search_articles(db: Session, *, skip: int = 0, limit: int = 50,
                    search: str | None = None, tag_id: int | None = None) -> ArticleListOut:
    articles, total = list_articles(db, skip=skip, limit=limit, search=search, tag_id=tag_id)
    return ArticleListOut(articles=[to_article_dto(article) for article in articles], total=total)


def edit_article(db: Session, article_id: int, user: User, data: ArticleUpdate) -> ArticleOut:
    return to_article_dto(update_article(db, article_id, user, data.model_dump(exclude_unset=True)))
