"""
Article Routes - CRUD for Knowledge Base articles.
Endpoints to manage knowledge base articles, search by keywords, and filter by tags.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.db.session import get_db
from app.core.deps import get_current_user, require_role
from app.services.article_service import (
    create_article,
    list_articles,
    get_article,
    update_article,
    delete_article,
)
from app.schemas.article_schema import ArticleCreate, ArticleUpdate, ArticleOut
from app.models.user import User

router = APIRouter(prefix="/api/articles", tags=["Knowledge Base"])


@router.post("/", response_model=ArticleOut, status_code=201)
def create_new_article(
    article_in: ArticleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """Create a Knowledge Base article (Support/Admin only)."""
    article = create_article(
        db,
        user=current_user,
        title=article_in.title,
        content=article_in.content,
        tag_ids=article_in.tag_ids,
    )
    return _build_article_response(article)


@router.get("/")
def list_all_articles(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = None,
    tag_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List Knowledge Base articles with search and tag filters (authenticated users)."""
    articles, total = list_articles(db, skip=skip, limit=limit, search=search, tag_id=tag_id)
    return {
        "articles": [_build_article_response(a) for a in articles],
        "total": total,
    }


@router.get("/{article_id}", response_model=ArticleOut)
def get_single_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single Knowledge Base article by ID."""
    article = get_article(db, article_id)
    return _build_article_response(article)


@router.put("/{article_id}", response_model=ArticleOut)
def update_existing_article(
    article_id: int,
    article_in: ArticleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """Update a Knowledge Base article (Support/Admin only)."""
    updates = article_in.model_dump(exclude_unset=True)
    article = update_article(db, article_id, current_user, updates)
    return _build_article_response(article)


@router.delete("/{article_id}")
def remove_article(
    article_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """Delete a Knowledge Base article (Support/Admin only)."""
    delete_article(db, article_id, current_user)
    return {"message": "Article deleted successfully"}


def _build_article_response(article) -> dict:
    """Build ArticleOut dictionary from KnowledgeArticle model."""
    return {
        "article_id": article.article_id,
        "title": article.title,
        "content": article.content,
        "author_name": article.author.name if article.author else "Unknown",
        "tags": [tag.tag_name for tag in article.tags] if article.tags else [],
        "created_at": article.created_at,
        "updated_at": article.updated_at,
    }
