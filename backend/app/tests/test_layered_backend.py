"""Regression coverage for the extracted Help and Copilot layers."""
import pytest
from sqlalchemy.exc import SQLAlchemyError

from app.models.help_faq import HelpFaq
from app.repositories import help_repo, ai_chat_repo
from app.services import copilot_service
from app.db import health


def test_conversation_history_is_user_scoped(client, seed_data, register_and_login, monkeypatch):
    monkeypatch.setattr(copilot_service, "_generate_ai_reply", lambda text: "Test reply")
    owner = register_and_login("Owner", "owner@example.com")
    response = client.post("/api/ai/chat", json={"message": "Help me"}, cookies=owner)
    assert response.status_code == 200
    session_id = response.json()["session_id"]
    other = register_and_login("Other", "other@example.com")
    assert client.get("/api/ai/history", cookies=other).json() == []
    assert client.delete(f"/api/ai/history/{session_id}", cookies=other).status_code == 404
    history = client.get("/api/ai/history", cookies=owner).json()
    assert len(history) == 1
    assert [m["role"] for m in history[0]["messages"]] == ["user", "assistant"]


def test_help_excludes_unpublished_faqs(client, db_session):
    db_session.add(HelpFaq(category="Hidden", question="Hidden question?",
                           answer="Hidden answer", is_published=False))
    db_session.commit()
    assert client.get("/api/help/info").json()["faq_categories"] == []


def test_help_reports_database_failure(client, monkeypatch):
    monkeypatch.setattr(health, "is_available", lambda db: False)
    response = client.get("/api/help/info")
    assert response.status_code == 200
    assert response.json()["system_status"]["database_status"] == "degraded"
    assert response.json()["faq_categories"] == []


def test_copilot_exchange_rolls_back_on_commit_failure(db_session, monkeypatch):
    from uuid import uuid4
    from app.models.ai_chat import AIChatMessage

    def fail_commit():
        raise SQLAlchemyError("database unavailable")

    from app.schemas.ai_chat_schema import AIChatRequest
    monkeypatch.setattr(copilot_service, "_generate_ai_reply", lambda text: "Reply")
    monkeypatch.setattr(db_session, "commit", fail_commit)
    with pytest.raises(SQLAlchemyError):
        copilot_service.chat(
            db_session, type("Actor", (), {"user_id": uuid4()})(),
            AIChatRequest(message="Question", session_id="session"),
        )
    assert not db_session.new
    assert db_session.query(AIChatMessage).count() == 0


def test_customer_cannot_manage_faqs(client, seed_data, register_and_login):
    cookies = register_and_login("Customer", "faq-customer@example.com")
    response = client.post("/api/help/faqs", cookies=cookies, json={
        "category": "General", "question": "Can I edit FAQs?", "answer": "Admins only.",
    })
    assert response.status_code == 403
