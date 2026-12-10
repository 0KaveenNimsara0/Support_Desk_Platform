"""Administrative application operations."""
from sqlalchemy.orm import Session

from app.repositories import user_repo
from app.schemas.user_schema import SupportAgentOption


def list_support_agents(db: Session) -> list[SupportAgentOption]:
    return [
        SupportAgentOption.model_validate(user)
        for user in user_repo.get_active_support_agents(db)
    ]
