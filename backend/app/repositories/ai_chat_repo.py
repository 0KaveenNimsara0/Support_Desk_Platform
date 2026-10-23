"""Persistence for user-scoped AI conversations."""
from uuid import UUID
from sqlalchemy import select, delete
from sqlalchemy.orm import Session
from app.models.ai_chat import AIChatMessage


def create_exchange(db: Session, user_id: UUID, session_id: str, message: str, reply: str) -> AIChatMessage:
    user_message = AIChatMessage(user_id=user_id, session_id=session_id, role="user", content=message)
    assistant = AIChatMessage(user_id=user_id, session_id=session_id, role="assistant", content=reply)
    try:
        db.add_all([user_message, assistant])
        db.commit()
        db.refresh(assistant)
    except Exception:
        db.rollback()
        raise
    return assistant


def get_by_user(db: Session, user_id: UUID) -> list[AIChatMessage]:
    return list(db.scalars(select(AIChatMessage).where(AIChatMessage.user_id == user_id)
        .order_by(AIChatMessage.created_at, AIChatMessage.id)).all())


def delete_session(db: Session, user_id: UUID, session_id: str) -> int:
    result = db.execute(delete(AIChatMessage).where(
        AIChatMessage.user_id == user_id, AIChatMessage.session_id == session_id))
    db.commit()
    return result.rowcount
