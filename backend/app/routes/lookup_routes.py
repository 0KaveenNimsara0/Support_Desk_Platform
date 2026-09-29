"""
Lookup Routes - Read-only endpoints for reference data.
Populates frontend dropdowns for categories, priorities, statuses, roles, tags, and sentiments.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.lookup_service import (
    get_categories,
    get_priorities,
    get_statuses,
    get_roles,
    get_tags,
    get_sentiments,
)
from app.schemas.common_schema import (
    StatusOut,
    PriorityOut,
    RoleOut,
    TagOut,
    SentimentOut,
)
from app.schemas.category_schema import CategoryOut

router = APIRouter(prefix="/api/lookup", tags=["Lookup Data"])


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    """Get all ticket categories."""
    return get_categories(db)


@router.get("/priorities", response_model=list[PriorityOut])
def list_priorities(db: Session = Depends(get_db)):
    """Get all ticket priorities."""
    return get_priorities(db)


@router.get("/statuses", response_model=list[StatusOut])
def list_statuses(db: Session = Depends(get_db)):
    """Get all ticket statuses."""
    return get_statuses(db)


@router.get("/roles", response_model=list[RoleOut])
def list_roles(db: Session = Depends(get_db)):
    """Get all user roles."""
    return get_roles(db)


@router.get("/tags", response_model=list[TagOut])
def list_tags(db: Session = Depends(get_db)):
    """Get all article tags."""
    return get_tags(db)


@router.get("/sentiments", response_model=list[SentimentOut])
def list_sentiments(db: Session = Depends(get_db)):
    """Get all sentiment types."""
    return get_sentiments(db)
