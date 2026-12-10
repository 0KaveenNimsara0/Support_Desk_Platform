"""Admin-only operations for ticket assignment."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.deps import require_role
from app.db.session import get_db
from app.models.user import User
from app.schemas.user_schema import SupportAgentOption
from app.services.admin_service import list_support_agents as fetch_support_agents

router = APIRouter(prefix="/api/admin", tags=["Administration"])


@router.get("/support-agents", response_model=list[SupportAgentOption])
def list_support_agents(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin")),
):
    return fetch_support_agents(db)
