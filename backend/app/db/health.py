"""Database connectivity diagnostics, separate from FAQ persistence."""
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session


def is_available(db: Session) -> bool:
    try:
        with db.begin_nested():
            db.execute(text("SELECT 1"))
        return True
    except SQLAlchemyError:
        return False


