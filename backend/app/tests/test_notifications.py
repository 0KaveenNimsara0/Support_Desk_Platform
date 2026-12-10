from unittest.mock import MagicMock, patch

from app.core.config import settings
from app.models.notification import Notification
from app.models.notification_job import NotificationJob
from app.models.user import User
from app.services.email_service import send_notification_email
from app.workers.notification_worker import process_next_notification_job


def process_queued_jobs(db_session):
    with patch("app.workers.notification_worker.send_notification_email") as send_email:
        while process_next_notification_job(db_session):
            pass
    return send_email


def test_ticket_events_create_user_scoped_notifications(client, db_session, seed_data, register_and_login):
    customer_cookies = register_and_login("Notification Customer", "notification-customer@example.com")
    support_cookies = register_and_login("Notification Support", "notification-support@example.com")
    support_user = db_session.query(User).filter_by(email="notification-support@example.com").one()
    support_user.role_id = 2
    other_support_cookies = register_and_login("Other Notification Support", "other-notification-support@example.com")
    other_support = db_session.query(User).filter_by(email="other-notification-support@example.com").one()
    other_support.role_id = 2
    admin_cookies = register_and_login("Notification Admin", "notification-admin@example.com")
    admin_user = db_session.query(User).filter_by(email="notification-admin@example.com").one()
    admin_user.role_id = 3
    db_session.commit()

    created = client.post(
        "/api/tickets/",
        json={
            "title": "Notification routing test",
            "description": "Check ticket notification behavior.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=customer_cookies,
    )
    assert created.status_code == 201
    ticket_id = created.json()["ticket_id"]
    assert db_session.query(NotificationJob).count() == 2
    send_email = process_queued_jobs(db_session)
    email_recipients = {call.args[0] for call in send_email.call_args_list}
    assert email_recipients == {
        "notification-customer@example.com",
        "notification-admin@example.com",
    }
    customer_inbox = client.get("/api/notifications/", cookies=customer_cookies)
    assert customer_inbox.json()["unread_count"] == 1
    assert customer_inbox.json()["notifications"][0]["event_type"] == "ticket_created"

    support_inbox = client.get("/api/notifications/", cookies=support_cookies)
    assert support_inbox.status_code == 200
    assert support_inbox.json()["unread_count"] == 0
    other_inbox = client.get("/api/notifications/", cookies=other_support_cookies)
    assert other_inbox.json()["unread_count"] == 0
    admin_inbox = client.get("/api/notifications/", cookies=admin_cookies)
    assert admin_inbox.json()["unread_count"] == 1
    assert admin_inbox.json()["notifications"][0]["event_type"] == "ticket_created"

    updated = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(support_user.user_id)},
        cookies=admin_cookies,
    )
    assert updated.status_code == 200
    process_queued_jobs(db_session)

    customer_reply = client.post(
        f"/api/tickets/{ticket_id}/messages",
        json={"message": "Here is an extra detail about the issue."},
        cookies=customer_cookies,
    )
    assert customer_reply.status_code == 201
    process_queued_jobs(db_session)
    support_inbox = client.get("/api/notifications/", cookies=support_cookies)
    assert support_inbox.json()["unread_count"] == 2
    assert support_inbox.json()["notifications"][0]["event_type"] == "new_reply"
    other_inbox = client.get("/api/notifications/", cookies=other_support_cookies)
    assert other_inbox.json()["unread_count"] == 0

    ticket_update = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status_id": 2},
        cookies=support_cookies,
    )
    assert ticket_update.status_code == 200
    process_queued_jobs(db_session)

    reply = client.post(
        f"/api/tickets/{ticket_id}/messages",
        json={"message": "I am looking into this issue."},
        cookies=support_cookies,
    )
    assert reply.status_code == 201
    process_queued_jobs(db_session)

    customer_inbox = client.get("/api/notifications/", cookies=customer_cookies)
    assert customer_inbox.status_code == 200
    customer_notifications = customer_inbox.json()["notifications"]
    assert {item["event_type"] for item in customer_notifications} == {
        "ticket_created",
        "assignment_changed",
        "ticket_updated",
        "new_reply",
    }
    assert customer_inbox.json()["unread_count"] == 4

    notification_id = customer_notifications[0]["notification_id"]
    mark_read = client.patch(
        f"/api/notifications/{notification_id}/read",
        cookies=customer_cookies,
    )
    assert mark_read.status_code == 200
    assert mark_read.json()["read_at"] is not None
    assert client.patch(
        f"/api/notifications/{notification_id}/read",
        cookies=support_cookies,
    ).status_code == 404

    mark_all = client.post("/api/notifications/read-all", cookies=customer_cookies)
    assert mark_all.status_code == 200
    assert client.get("/api/notifications/", cookies=customer_cookies).json()["unread_count"] == 0


def test_notification_email_uses_configured_smtp(monkeypatch):
    monkeypatch.setattr(settings, "SMTP_HOST", "smtp.example.test")
    monkeypatch.setattr(settings, "SMTP_PORT", 587)
    monkeypatch.setattr(settings, "SMTP_USERNAME", "mailer")
    monkeypatch.setattr(settings, "SMTP_PASSWORD", "test-password")
    monkeypatch.setattr(settings, "SMTP_FROM_EMAIL", "support@example.test")
    monkeypatch.setattr(settings, "SMTP_USE_TLS", True)

    smtp = MagicMock()
    smtp.__enter__.return_value = smtp
    with patch("app.services.email_service.smtplib.SMTP", return_value=smtp):
        send_notification_email("customer@example.test", "Ticket update", "Your ticket was updated.")

    smtp.starttls.assert_called_once()
    smtp.login.assert_called_once_with("mailer", "test-password")
    sent_message = smtp.send_message.call_args.args[0]
    assert sent_message["To"] == "customer@example.test"
    assert sent_message["Subject"] == "Ticket update"


def test_worker_retries_email_without_creating_duplicate_notification(
    client, db_session, seed_data, register_and_login
):
    cookies = register_and_login("Retry Customer", "retry-customer@example.com")
    response = client.post(
        "/api/tickets/",
        json={
            "title": "Worker retry test",
            "description": "Verify failed emails can be retried.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cookies,
    )
    assert response.status_code == 201

    job = db_session.query(NotificationJob).filter_by(
        recipient_email="retry-customer@example.com"
    ).one()
    with patch(
        "app.workers.notification_worker.send_notification_email",
        side_effect=OSError("Temporary SMTP issue"),
    ):
        assert process_next_notification_job(db_session)

    db_session.refresh(job)
    assert job.status == "pending"
    assert job.attempts == 1
    assert db_session.query(Notification).filter_by(delivery_job_id=job.job_id).count() == 1

    job.available_at = job.created_at
    db_session.commit()
    with patch("app.workers.notification_worker.send_notification_email"):
        assert process_next_notification_job(db_session)

    db_session.refresh(job)
    assert job.status == "completed"
    assert db_session.query(Notification).filter_by(delivery_job_id=job.job_id).count() == 1
