from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models import Sentiment

def get_all(db: Session) -> list[Sentiment]:
    """Get all sentiments."""
    stmt = select(Sentiment)
    return list(db.scalars(stmt).all())

def get_by_name(db: Session, name: str) -> Sentiment | None:
    """Get a sentiment by its name."""
    stmt = select(Sentiment).where(Sentiment.sentiment_name == name)
    return db.scalars(stmt).first()
