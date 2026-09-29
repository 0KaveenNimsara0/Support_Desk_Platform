"""
AI Routes - AI-assisted ticket analysis and draft reply endpoints.
Accessible only to Support and Admin roles.
AI suggestions are advisory and require human approval.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.deps import require_role
from app.services.ai_service import analyze_ticket, draft_reply
from app.schemas.ai_schema import AIAnalyzeOut, AIDraftReplyOut
from app.models.user import User

router = APIRouter(prefix="/api/tickets", tags=["AI Features"])


@router.post("/{ticket_id}/ai/analyze", response_model=AIAnalyzeOut)
def ai_analyze_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """
    Generate an AI analysis for a ticket, including a summary,
    category/priority suggestions, and sentiment analysis.
    """
    insight = analyze_ticket(db, ticket_id)
    return _build_analyze_response(insight)


@router.post("/{ticket_id}/ai/draft-reply", response_model=AIDraftReplyOut)
def ai_draft_reply(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Support", "Admin")),
):
    """
    Generate an AI draft reply utilizing relevant Knowledge Base articles as context.
    Staff members can review and edit before sending.
    """
    insight = draft_reply(db, ticket_id)
    return {
        "draft_reply": insight.draft_reply or "",
        "model_name": insight.model_name,
        "created_at": insight.created_at,
    }


def _build_analyze_response(insight) -> dict:
    """
    Build AIAnalyzeOut response dictionary from AIInsight model.
    """
    return {
        "summary": insight.summary,
        "suggested_category": (
            insight.suggested_category.category_name
            if insight.suggested_category
            else None
        ),
        "suggested_priority": (
            insight.suggested_priority.priority_name
            if insight.suggested_priority
            else None
        ),
        "sentiment": (
            insight.sentiment.sentiment_name if insight.sentiment else None
        ),
        "suggestion_reason": insight.suggestion_reason,
        "model_name": insight.model_name,
        "created_at": insight.created_at,
    }
