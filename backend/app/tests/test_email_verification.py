import re
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from app.models.notification import Notification
from app.models.notification_job import NotificationJob
from app.models.user import User
from app.workers.notification_worker import process_next_notification_job


def register_user(client, name, email):
    registration = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": "password123"},
    )
    assert registration.status_code == 201
    login = client.post(
        "/api/auth/login",
        json={"email": email, "password": "password123"},
    )
    assert login.status_code == 200
    return login.cookies


def get_code(db_session, email):
    job = (
        db_session.query(NotificationJob)
        .filter_by(recipient_email=email, event_type="email_verification")
        .order_by(NotificationJob.job_id.desc())
        .first()
    )
    assert job is not None
    match = re.search(r"code is (\d{6})", job.email_message)
    assert match is not None
    return job, match.group(1)


def test_signup_queues_otp_and_verification_unlocks_ticket_creation(
    client, db_session, seed_data
):
    cookies = register_user(client, "New Customer", "verify@example.com")
    current_user = client.get("/api/auth/me", cookies=cookies).json()
    assert current_user["email_verified"] is False
    assert current_user["pending_email"] == "verify@example.com"

    job, code = get_code(db_session, "verify@example.com")
    assert job.ticket_id is None
    assert job.creates_notification is False
    with patch("app.workers.notification_worker.send_notification_email") as send_email:
        assert process_next_notification_job(db_session)
    send_email.assert_called_once()
    assert db_session.query(Notification).count() == 0

    verified = client.post(
        "/api/auth/email-verification/verify",
        json={"code": code},
        cookies=cookies,
    )
    assert verified.status_code == 200
    assert verified.json()["email_verified"] is True
    assert verified.json()["pending_email"] is None

    created = client.post(
        "/api/tickets/",
        json={
            "title": "Verified customer ticket",
            "description": "A verified account can now request support.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cookies,
    )
    assert created.status_code == 201


def test_verification_rejects_wrong_and_expired_codes(client, db_session, seed_data):
    cookies = register_user(client, "OTP Customer", "otp@example.com")
    user = db_session.query(User).filter_by(email="otp@example.com").one()
    _, code = get_code(db_session, "otp@example.com")

    wrong_code = "999999" if code != "999999" else "000001"
    response = client.post(
        "/api/auth/email-verification/verify",
        json={"code": wrong_code},
        cookies=cookies,
    )
    assert response.status_code == 400

    user.email_otp_expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db_session.commit()
    expired = client.post(
        "/api/auth/email-verification/verify",
        json={"code": code},
        cookies=cookies,
    )
    assert expired.status_code == 400
    assert "expired" in expired.json()["detail"].lower()


def test_resend_cooldown_and_latest_code_invalidation(client, db_session, seed_data):
    cookies = register_user(client, "Resend Customer", "resend@example.com")
    user = db_session.query(User).filter_by(email="resend@example.com").one()
    _, old_code = get_code(db_session, "resend@example.com")

    cooldown = client.post(
        "/api/auth/email-verification/send",
        cookies=cookies,
    )
    assert cooldown.status_code == 400

    user.email_otp_sent_at = datetime.now(timezone.utc) - timedelta(seconds=61)
    db_session.commit()
    resent = client.post(
        "/api/auth/email-verification/send",
        cookies=cookies,
    )
    assert resent.status_code == 200
    _, new_code = get_code(db_session, "resend@example.com")
    assert new_code != old_code

    invalidated = client.post(
        "/api/auth/email-verification/verify",
        json={"code": old_code},
        cookies=cookies,
    )
    assert invalidated.status_code == 400
    verified = client.post(
        "/api/auth/email-verification/verify",
        json={"code": new_code},
        cookies=cookies,
    )
    assert verified.status_code == 200


def test_verification_locks_after_five_incorrect_codes(client, db_session, seed_data):
    cookies = register_user(client, "Locked OTP Customer", "locked-otp@example.com")
    user = db_session.query(User).filter_by(email="locked-otp@example.com").one()
    _, correct_code = get_code(db_session, "locked-otp@example.com")
    wrong_code = "999999" if correct_code != "999999" else "000001"

    responses = [
        client.post(
            "/api/auth/email-verification/verify",
            json={"code": wrong_code},
            cookies=cookies,
        )
        for _ in range(5)
    ]
    assert all(response.status_code == 400 for response in responses)
    assert "too many" in responses[-1].json()["detail"].lower()

    locked = client.post(
        "/api/auth/email-verification/verify",
        json={"code": correct_code},
        cookies=cookies,
    )
    assert locked.status_code == 400
    assert "request a verification code" in locked.json()["detail"].lower()

    user.email_otp_sent_at = datetime.now(timezone.utc) - timedelta(seconds=61)
    db_session.commit()
    resent = client.post("/api/auth/email-verification/send", cookies=cookies)
    assert resent.status_code == 200
    _, new_code = get_code(db_session, "locked-otp@example.com")
    assert client.post(
        "/api/auth/email-verification/verify",
        json={"code": new_code},
        cookies=cookies,
    ).status_code == 200


def test_email_change_keeps_old_address_until_new_address_is_verified(
    client, db_session, seed_data, register_and_login
):
    cookies = register_and_login("Email Owner", "owner-email@example.com")
    register_and_login("Other User", "already-used@example.com")

    duplicate = client.post(
        "/api/auth/email-change",
        json={"email": "already-used@example.com", "current_password": "password123"},
        cookies=cookies,
    )
    assert duplicate.status_code == 400

    wrong_password = client.post(
        "/api/auth/email-change",
        json={"email": "new-email@example.com", "current_password": "wrong-password"},
        cookies=cookies,
    )
    assert wrong_password.status_code == 400

    requested = client.post(
        "/api/auth/email-change",
        json={"email": "new-email@example.com", "current_password": "password123"},
        cookies=cookies,
    )
    assert requested.status_code == 200
    current = client.get("/api/auth/me", cookies=cookies).json()
    assert current["email"] == "owner-email@example.com"
    assert current["pending_email"] == "new-email@example.com"
    assert current["email_verified"] is True

    _, code = get_code(db_session, "new-email@example.com")
    verified = client.post(
        "/api/auth/email-verification/verify",
        json={"code": code},
        cookies=cookies,
    )
    assert verified.status_code == 200
    assert verified.json()["email"] == "new-email@example.com"
    assert verified.json()["pending_email"] is None

    assert client.post(
        "/api/auth/login",
        json={"email": "owner-email@example.com", "password": "password123"},
    ).status_code == 401
    assert client.post(
        "/api/auth/login",
        json={"email": "new-email@example.com", "password": "password123"},
    ).status_code == 200


def test_unverified_customer_cannot_create_ticket_or_reply(
    client, seed_data, register_and_login
):
    verified_cookies = register_and_login("Verified Owner", "ticket-owner@example.com")
    ticket = client.post(
        "/api/tickets/",
        json={
            "title": "Existing ticket",
            "description": "A verified user created this ticket.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=verified_cookies,
    )
    assert ticket.status_code == 201

    unverified_cookies = register_user(client, "Unverified User", "blocked@example.com")
    payload = {
        "title": "Blocked ticket",
        "description": "An unverified user cannot create this ticket.",
        "category_id": 1,
        "priority_id": 1,
    }
    assert client.post("/api/tickets/", json=payload, cookies=unverified_cookies).status_code == 403
    assert client.post(
        f"/api/tickets/{ticket.json()['ticket_id']}/messages",
        json={"message": "An unverified user cannot reply."},
        cookies=unverified_cookies,
    ).status_code == 403
