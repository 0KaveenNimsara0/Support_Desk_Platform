"""
Help Routes - Provides FAQ, platform guidance, and live service health diagnostics.
Supports dynamic FAQ management by Administrators.
Prefix: /api/help
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.core.config import settings
from app.core.deps import require_role
from app.models.help_faq import HelpFaq
from app.models.user import User
from app.schemas.help_schema import HelpFaqCreate, HelpFaqUpdate, HelpFaqOut

router = APIRouter(prefix="/api/help", tags=["Help & Support"])


@router.get("/info")
def get_help_info(db: Session = Depends(get_db)):
    """
    Return comprehensive platform support FAQs from database,
    system diagnostics, and escalation contacts.
    """
    # Check live DB connection
    db_status = "operational"
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        db_status = "degraded"

    ai_status = "operational" if settings.AI_API_KEY else "disabled"

    # Fetch published FAQs dynamically from database
    faqs = (
        db.query(HelpFaq)
        .filter(HelpFaq.is_published == True)
        .order_by(HelpFaq.category, HelpFaq.order_index, HelpFaq.faq_id)
        .all()
    )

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

    return {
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


@router.post("/faqs", response_model=HelpFaqOut, status_code=status.HTTP_201_CREATED)
def create_faq(
    faq_in: HelpFaqCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin")),
):
    """
    Create a new FAQ entry in the Help Center (Admin only).
    """
    new_faq = HelpFaq(
        category=faq_in.category.strip(),
        question=faq_in.question.strip(),
        answer=faq_in.answer.strip(),
        order_index=faq_in.order_index or 0,
        is_published=True,
    )
    db.add(new_faq)
    db.commit()
    db.refresh(new_faq)
    return new_faq


@router.put("/faqs/{faq_id}", response_model=HelpFaqOut)
def update_faq(
    faq_id: int,
    faq_in: HelpFaqUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin")),
):
    """
    Update an existing FAQ entry (Admin only).
    """
    faq = db.query(HelpFaq).filter(HelpFaq.faq_id == faq_id).first()
    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="FAQ entry not found",
        )

    if faq_in.category is not None:
        faq.category = faq_in.category.strip()
    if faq_in.question is not None:
        faq.question = faq_in.question.strip()
    if faq_in.answer is not None:
        faq.answer = faq_in.answer.strip()
    if faq_in.order_index is not None:
        faq.order_index = faq_in.order_index
    if faq_in.is_published is not None:
        faq.is_published = faq_in.is_published

    db.commit()
    db.refresh(faq)
    return faq


@router.delete("/faqs/{faq_id}")
def delete_faq(
    faq_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin")),
):
    """
    Delete an FAQ entry from the Help Center (Admin only).
    """
    faq = db.query(HelpFaq).filter(HelpFaq.faq_id == faq_id).first()
    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="FAQ entry not found",
        )

    db.delete(faq)
    db.commit()
    return {"message": "FAQ deleted successfully"}
