from typing import Any
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.models import AIInsight

def create(db: Session, ticket_id: int, summary: str | None = None, suggested_category_id: int | None = None, suggested_priority_id: int | None = None, sentiment_id: int | None = None, suggestion_reason: str | None = None, draft_reply: str | None = None, provider_name: str | None = None, model_name: str | None = None) -> AIInsight:
    """Create a new AI insight for a ticket."""
    insight = AIInsight(
        ticket_id=ticket_id,
        summary=summary,
        suggested_category_id=suggested_category_id,
        suggested_priority_id=suggested_priority_id,
        sentiment_id=sentiment_id,
        suggestion_reason=suggestion_reason,
        draft_reply=draft_reply,
        provider_name=provider_name,
        model_name=model_name
    )
    db.add(insight)
    db.commit()
    db.refresh(insight)
    return insight

def get_latest_by_ticket(db: Session, ticket_id: int) -> AIInsight | None:
    """Get the most recent AI insight for a specific ticket."""
    stmt = (
        select(AIInsight)
        .where(AIInsight.ticket_id == ticket_id)
        .order_by(AIInsight.created_at.desc())
        .options(
            joinedload(AIInsight.suggested_category),
            joinedload(AIInsight.suggested_priority),
            joinedload(AIInsight.sentiment)
        )
    )
    return db.scalars(stmt).first()

def get_by_ticket(db: Session, ticket_id: int) -> list[AIInsight]:
    """Get all AI insights for a specific ticket."""
    stmt = select(AIInsight).where(AIInsight.ticket_id == ticket_id).order_by(AIInsight.created_at.desc())
    return list(db.scalars(stmt).all())
