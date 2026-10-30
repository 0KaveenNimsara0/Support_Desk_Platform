"""FAQ persistence."""
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.help_faq import HelpFaq


def get_published(db: Session) -> list[HelpFaq]:
    return list(db.scalars(select(HelpFaq).where(HelpFaq.is_published.is_(True))
        .order_by(HelpFaq.category, HelpFaq.order_index, HelpFaq.faq_id)).all())


def get_by_id(db: Session, faq_id: int) -> HelpFaq | None:
    return db.get(HelpFaq, faq_id)


def create(db: Session, values: dict) -> HelpFaq:
    faq = HelpFaq(**values)
    db.add(faq)
    db.flush()
    db.refresh(faq)
    return faq


def update(db: Session, faq: HelpFaq, values: dict) -> HelpFaq:
    for field, value in values.items():
        setattr(faq, field, value)
    db.flush()
    db.refresh(faq)
    return faq


def delete(db: Session, faq: HelpFaq) -> None:
    db.delete(faq)
    db.flush()
