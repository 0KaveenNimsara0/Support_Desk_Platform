"""HTTP endpoints for help information and FAQ administration."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.deps import require_role
from app.models.user import User
from app.schemas.help_schema import HelpFaqCreate, HelpFaqUpdate, HelpFaqOut, HelpInfoOut
from app.schemas.common_schema import MessageResponse
from app.services import help_service

router = APIRouter(prefix="/api/help", tags=["Help & Support"])


@router.get("/info", response_model=HelpInfoOut)
def get_help_info(db: Session = Depends(get_db)):
    return help_service.get_info(db)


@router.post("/faqs", response_model=HelpFaqOut, status_code=status.HTTP_201_CREATED)
def create_faq(faq_in: HelpFaqCreate, db: Session = Depends(get_db),
               current_user: User = Depends(require_role("Admin"))):
    return help_service.create_faq(db, faq_in)


@router.put("/faqs/{faq_id}", response_model=HelpFaqOut)
def update_faq(faq_id: int, faq_in: HelpFaqUpdate, db: Session = Depends(get_db),
               current_user: User = Depends(require_role("Admin"))):
    return help_service.update_faq(db, faq_id, faq_in)


@router.delete("/faqs/{faq_id}", response_model=MessageResponse)
def delete_faq(faq_id: int, db: Session = Depends(get_db),
               current_user: User = Depends(require_role("Admin"))):
    help_service.delete_faq(db, faq_id)
    return MessageResponse(message="FAQ deleted successfully")
