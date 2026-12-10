import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_notification_email(recipient: str, subject: str, body: str) -> bool:
    if not settings.SMTP_HOST or not settings.SMTP_FROM_EMAIL:
        logger.warning(
            "Notification email was not sent: configure SMTP_HOST and SMTP_FROM_EMAIL."
        )
        return False

    if settings.SMTP_USERNAME and not settings.SMTP_PASSWORD:
        logger.error(
            "Notification email was not sent: SMTP_PASSWORD is required with SMTP_USERNAME."
        )
        return False

    email = EmailMessage()
    email["From"] = settings.SMTP_FROM_EMAIL
    email["To"] = recipient
    email["Subject"] = subject
    email.set_content(body)

    try:
        with smtplib.SMTP(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=settings.SMTP_TIMEOUT_SECONDS,
        ) as server:
            server.ehlo()
            if settings.SMTP_USE_TLS:
                server.starttls()
                server.ehlo()
            if settings.SMTP_USERNAME:
                server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
            server.send_message(email)
        return True
    except (OSError, smtplib.SMTPException):
        logger.exception("SMTP notification delivery failed.")
        raise
