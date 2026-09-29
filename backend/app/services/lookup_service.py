from sqlalchemy.orm import Session
from app.repositories import category_repo, priority_repo, status_repo, role_repo, tag_repo, sentiment_repo

def get_categories(db: Session):
    return category_repo.get_all(db)

def get_priorities(db: Session):
    return priority_repo.get_all(db)

def get_statuses(db: Session):
    return status_repo.get_all(db)

def get_roles(db: Session):
    return role_repo.get_all(db)

def get_tags(db: Session):
    return tag_repo.get_all(db)

def get_sentiments(db: Session):
    return sentiment_repo.get_all(db)
