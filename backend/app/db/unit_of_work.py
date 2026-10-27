"""Commit once per application use case, including DTO construction.

Repositories flush changes; only the outermost decorated service commits.
The existing session transaction may already contain authentication reads.
"""
from functools import wraps
from sqlalchemy.orm import Session


def transactional(operation):
    @wraps(operation)
    def wrapped(db: Session, *args, **kwargs):
        if db.info.get("application_transaction"):
            return operation(db, *args, **kwargs)
        db.info["application_transaction"] = True
        try:
            result = operation(db, *args, **kwargs)
            db.commit()
            return result
        except Exception:
            db.rollback()
            raise
        finally:
            db.info.pop("application_transaction", None)
    return wrapped
