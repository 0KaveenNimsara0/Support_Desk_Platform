"""HTTP endpoints for the AI Copilot."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.ai_chat_schema import AIChatRequest, AIChatResponse, AIChatSessionOut
from app.schemas.common_schema import MessageResponse
from app.services import copilot_service

router = APIRouter(prefix="/api/ai", tags=["AI Copilot Assistant"])


@router.post("/chat", response_model=AIChatResponse)
def chat_with_copilot(chat_in: AIChatRequest, db: Session = Depends(get_db),
                      current_user: User = Depends(get_current_user)):
    return copilot_service.chat(db, current_user, chat_in)


@router.get("/history", response_model=list[AIChatSessionOut])
def get_chat_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return copilot_service.get_history(db, current_user)


@router.delete("/history/{session_id}", response_model=MessageResponse)
def delete_chat_session(session_id: str, db: Session = Depends(get_db),
                        current_user: User = Depends(get_current_user)):
    copilot_service.delete_session(db, current_user, session_id)
    return MessageResponse(message="Conversation session deleted successfully")
