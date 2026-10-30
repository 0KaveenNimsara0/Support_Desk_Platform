"""Pure conversation grouping and response formatting."""
from app.models.ai_chat import AIChatMessage
from app.schemas.ai_chat_schema import AIChatSessionOut, AIChatMessageOut


def to_chat_history(records: list[AIChatMessage]) -> list[AIChatSessionOut]:
    sessions = {}
    for record in records:
        sessions.setdefault(record.session_id, []).append(record)
    results = []
    for session_id, messages in sessions.items():
        first = next((m for m in messages if m.role == "user"), messages[0])
        results.append(AIChatSessionOut(
            session_id=session_id,
            title=first.content[:40] + ("..." if len(first.content) > 40 else ""),
            last_message=messages[-1].content[:60],
            created_at=messages[0].created_at,
            messages=[AIChatMessageOut.model_validate(m) for m in messages],
        ))
    return sorted(results, key=lambda s: s.created_at, reverse=True)

