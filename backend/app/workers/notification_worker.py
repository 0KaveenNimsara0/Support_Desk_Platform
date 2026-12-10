import logging
import time
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import SessionLocal
from app.repositories import notification_repo
from app.services.email_service import send_notification_email

logger = logging.getLogger(__name__)
MAX_ATTEMPTS = 5


def process_next_notification_job(db: Session) -> bool:
    job_id = notification_repo.claim_next_job(db)
    db.commit()
    if job_id is None:
        return False

    job = notification_repo.get_job(db, job_id)
    if job is None:
        logger.error("Claimed notification job %s disappeared.", job_id)
        return True

    created_at = job.created_at
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)
    if (
        job.event_type == "email_verification"
        and datetime.now(timezone.utc) > created_at + timedelta(minutes=10)
    ):
        notification_repo.expire_job(db, job)
        db.commit()
        return True

    try:
        notification_repo.create_notification_for_job(db, job)
        db.commit()
        send_notification_email(
            job.recipient_email,
            job.title,
            job.email_message,
        )
        notification_repo.complete_job(db, job)
        db.commit()
    except Exception as exc:
        db.rollback()
        retry_job = notification_repo.get_job(db, job_id)
        if retry_job is None:
            logger.exception("Notification job %s disappeared during delivery.", job_id)
            return True
        notification_repo.retry_job(db, retry_job, str(exc), MAX_ATTEMPTS)
        db.commit()
        logger.exception(
            "Notification job %s failed on attempt %s.",
            job_id,
            retry_job.attempts,
        )
    return True


def run_worker() -> None:
    logger.info("Notification worker started.")
    while True:
        try:
            with SessionLocal() as db:
                processed = process_next_notification_job(db)
        except Exception:
            logger.exception("Notification worker encountered a database error.")
            processed = False

        if not processed:
            time.sleep(settings.NOTIFICATION_WORKER_POLL_SECONDS)


if __name__ == "__main__":
    logging.basicConfig(
        level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    run_worker()
