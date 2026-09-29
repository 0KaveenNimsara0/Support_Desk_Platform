from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Tag

def get_all(db: Session) -> list[Tag]:
    """Get all tags."""
    stmt = select(Tag)
    return list(db.scalars(stmt).all())

def get_by_id(db: Session, tag_id: int) -> Tag | None:
    """Get a tag by its ID."""
    stmt = select(Tag).where(Tag.tag_id == tag_id)
    return db.scalars(stmt).first()

def get_by_ids(db: Session, tag_ids: list[int]) -> list[Tag]:
    """Get multiple tags by their IDs."""
    if not tag_ids:
        return []
    stmt = select(Tag).where(Tag.tag_id.in_(tag_ids))
    return list(db.scalars(stmt).all())
