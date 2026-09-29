import os
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db.session import engine, SessionLocal
from app.database import Base
from app.models.role import Role
from app.models.user import User
from app.models.ticketCategory import TicketCategory
from app.models.ticketPrioritey import TicketPriority
from app.models.ticketStatus import TicketStatus
from app.models.sentiments import Sentiment
from app.models.tag import Tag
from app.models.knowledge_article import KnowledgeArticle
from app.core.security import get_password_hash

def seed_data(db: Session):
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    
    print("Seeding Roles...")
    roles_data = ["Customer", "Support", "Admin"]
    roles = {}
    for r in roles_data:
        role = db.query(Role).filter(Role.role_name == r).first()
        if not role:
            role = Role(role_name=r)
            db.add(role)
            db.commit()
            db.refresh(role)
        roles[r] = role

    print("Seeding Categories...")
    categories_data = ["Billing", "Account", "Technical", "Product", "Other"]
    for c in categories_data:
        if not db.query(TicketCategory).filter(TicketCategory.category_name == c).first():
            db.add(TicketCategory(category_name=c))
    db.commit()

    print("Seeding Priorities...")
    priorities_data = [
        {"name": "Low", "level": 1},
        {"name": "Medium", "level": 2},
        {"name": "High", "level": 3},
        {"name": "Urgent", "level": 4}
    ]
    for p in priorities_data:
        if not db.query(TicketPriority).filter(TicketPriority.priority_name == p["name"]).first():
            db.add(TicketPriority(priority_name=p["name"], priority_level=p["level"]))
    db.commit()

    print("Seeding Statuses...")
    statuses_data = ["Open", "In Progress", "Resolved", "Closed"]
    for s in statuses_data:
        if not db.query(TicketStatus).filter(TicketStatus.status_name == s).first():
            db.add(TicketStatus(status_name=s))
    db.commit()

    print("Seeding Sentiments...")
    sentiments_data = ["Positive", "Neutral", "Negative"]
    for s in sentiments_data:
        if not db.query(Sentiment).filter(Sentiment.sentiment_name == s).first():
            db.add(Sentiment(sentiment_name=s))
    db.commit()

    print("Seeding Tags...")
    tags_data = ["login", "password", "billing", "account", "technical", "product", "security"]
    tags = {}
    for t in tags_data:
        tag = db.query(Tag).filter(Tag.tag_name == t).first()
        if not tag:
            tag = Tag(tag_name=t)
            db.add(tag)
            db.commit()
            db.refresh(tag)
        tags[t] = tag

    print("Seeding Users...")
    users_data = [
        {"name": "Test Customer", "email": "customer@test.com", "role": roles["Customer"]},
        {"name": "Test Support", "email": "support@test.com", "role": roles["Support"]},
        {"name": "Test Admin", "email": "admin@test.com", "role": roles["Admin"]}
    ]
    hashed_pwd = get_password_hash("password123")
    admin_user = None
    for u in users_data:
        user = db.query(User).filter(User.email == u["email"]).first()
        if not user:
            user = User(
                name=u["name"],
                email=u["email"],
                password_hash=hashed_pwd,
                role_id=u["role"].role_id
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        if u["name"] == "Test Admin":
            admin_user = user

    print("Seeding Knowledge Articles...")
    articles_data = [
        {"title": "How to Reset Your Password", "content": "Steps to reset your password...", "tags": ["login", "password", "security"]},
        {"title": "Understanding Your Bill", "content": "How to read your monthly statement...", "tags": ["billing", "account"]},
        {"title": "Troubleshooting Login Issues", "content": "What to do if you cannot login...", "tags": ["login", "technical"]},
        {"title": "Product Return Policy", "content": "Our 30-day return policy explained...", "tags": ["product"]},
        {"title": "Account Security Best Practices", "content": "Keep your account safe...", "tags": ["security", "account"]},
    ]
    
    for a_data in articles_data:
        article = db.query(KnowledgeArticle).filter(KnowledgeArticle.title == a_data["title"]).first()
        if not article:
            article_tags = [tags[t] for t in a_data["tags"] if t in tags]
            article = KnowledgeArticle(
                title=a_data["title"],
                content=a_data["content"],
                created_by=admin_user.user_id,
                tags=article_tags
            )
            db.add(article)
    db.commit()
    print("Seed complete!")

if __name__ == "__main__":
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
