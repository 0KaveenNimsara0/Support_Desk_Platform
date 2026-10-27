"""Help-center business rules and diagnostics."""
from app.db.unit_of_work import transactional
from app.core.errors import NotFound
from sqlalchemy.orm import Session
from app.schemas.common_schema import MessageResponse
from app.core.config import settings
from app.repositories import help_repo
from app.schemas.help_schema import HelpFaqCreate, HelpFaqUpdate, HelpFaqOut, HelpInfoOut


def get_info(db: Session) -> HelpInfoOut:
    db_status = "operational" if help_repo.is_available(db) else "degraded"
    ai_status = "operational" if settings.AI_API_KEY else "disabled"
    faqs = help_repo.get_published(db) if db_status == "operational" else []
    categories_map: dict[str, list[dict]] = {}
    for f in faqs:
        if f.category not in categories_map:
            categories_map[f.category] = []
        categories_map[f.category].append({
            "faq_id": f.faq_id,
            "q": f.question,
            "a": f.answer,
            "order_index": f.order_index,
            "created_at": f.created_at,
        })

    faq_categories = [
        {"category": cat, "questions": q_list}
        for cat, q_list in categories_map.items()
    ]

    payload = {
        "system_status": {
            "platform_version": "1.0.0",
            "api_status": "operational",
            "database_status": db_status,
            "ai_engine_status": ai_status,
            "ai_model": settings.AI_MODEL or "Standard LLM",
        },
        "contact_info": {
            "email": "support@supportdesk.ai",
            "phone": "+1 (800) 555-DESK",
            "hours": "24/7 AI Automated Triage • Live Agent Support 8:00 AM - 6:00 PM EST",
            "sla": "Under 15 minutes for critical incidents",
        },
        "faq_categories": faq_categories,
    }
    return HelpInfoOut.model_validate(payload)


@transactional
def create_faq(db: Session, data: HelpFaqCreate) -> HelpFaqOut:
    values = data.model_dump()
    for field in ("category", "question", "answer"):
        values[field] = values[field].strip()
    values["order_index"] = values["order_index"] or 0
    values["is_published"] = True
    return HelpFaqOut.model_validate(help_repo.create(db, values))


def _get_faq(db: Session, faq_id: int):
    faq = help_repo.get_by_id(db, faq_id)
    if faq is None:
        raise NotFound(detail="FAQ entry not found")
    return faq


@transactional
def update_faq(db: Session, faq_id: int, data: HelpFaqUpdate) -> HelpFaqOut:
    faq = _get_faq(db, faq_id)
    values = data.model_dump(exclude_none=True, exclude_unset=True)
    for field in ("category", "question", "answer"):
        if field in values:
            values[field] = values[field].strip()
    return HelpFaqOut.model_validate(help_repo.update(db, faq, values))


@transactional
def delete_faq(db: Session, faq_id: int) -> MessageResponse:
    help_repo.delete(db, _get_faq(db, faq_id))
    return MessageResponse(message="FAQ deleted successfully")
