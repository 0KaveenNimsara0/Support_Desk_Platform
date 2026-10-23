"""
AI Routes - AI-assisted ticket analysis and draft reply endpoints.
Accessible only to Support and Admin roles.
AI suggestions are advisory and require human approval.
"""
from app.schemas.mappers import to_analyze_dto, to_draft_reply_dto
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
    return to_analyze_dto(insight)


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
    return to_draft_reply_dto(insight)
