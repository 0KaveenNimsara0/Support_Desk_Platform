"""Reference-data use cases return DTOs, never live ORM records."""
from sqlalchemy.orm import Session
from app.schemas.category_schema import CategoryOut
from app.schemas.common_schema import PriorityOut, StatusOut, RoleOut, TagOut, SentimentOut
from app.repositories import category_repo, priority_repo, status_repo, role_repo, tag_repo, sentiment_repo

def get_categories(db: Session) -> list[CategoryOut]:
    return [CategoryOut.model_validate(record) for record in category_repo.get_all(db)]

def get_priorities(db: Session) -> list[PriorityOut]:
    return [PriorityOut.model_validate(record) for record in priority_repo.get_all(db)]

def get_statuses(db: Session) -> list[StatusOut]:
    return [StatusOut.model_validate(record) for record in status_repo.get_all(db)]

def get_roles(db: Session) -> list[RoleOut]:
    return [RoleOut.model_validate(record) for record in role_repo.get_all(db)]

def get_tags(db: Session) -> list[TagOut]:
    return [TagOut.model_validate(record) for record in tag_repo.get_all(db)]

def get_sentiments(db: Session) -> list[SentimentOut]:
    return [SentimentOut.model_validate(record) for record in sentiment_repo.get_all(db)]
