"""
AI Tests - Test AI classification, validation, fallback handling, and graceful provider failure.
"""
import pytest
from unittest.mock import patch
from app.models.user import User


def test_ai_classification_output_validated(client, db_session, seed_data, register_and_login):
    """AI classification output is validated and successfully saved to the ticket."""
    # 1. Customer creates a ticket
    cust_cookies = register_and_login("AI Test Customer", "ai_cust@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Cannot login to dashboard",
            "description": "Getting error 500 when logging into portal.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )
    assert create_res.status_code == 201
    ticket_id = create_res.json()["ticket_id"]

    # 2. Support user calls AI analyze endpoint
    supp_cookies = register_and_login("AI Support", "ai_supp@example.com")
    support_user = db_session.query(User).filter(User.email == "ai_supp@example.com").first()
    support_user.role_id = 2  # Support role
    db_session.commit()

    # Mock the AI API response with structured data
    mock_ai_data = {
        "summary": "User receives 500 error when logging in.",
        "suggested_category": "Technical",
        "suggested_priority": "High",
        "sentiment": "Neutral",
        "suggestion_reason": "Technical authentication issue impacting access.",
    }

    with patch("app.services.ai_service._call_ai_api", return_value=mock_ai_data):
        ai_res = client.post(f"/api/tickets/{ticket_id}/ai/analyze", cookies=supp_cookies)
        assert ai_res.status_code == 200
        data = ai_res.json()
        assert data["summary"] == "User receives 500 error when logging in."
        assert data["suggested_category"] == "Technical"
        assert data["suggested_priority"] == "High"
        assert data["sentiment"] == "Neutral"


def test_ai_malformed_or_invalid_category_fallback(client, db_session, seed_data, register_and_login):
    """When AI returns unknown categories or malformed suggestions, fallback safely sets them to None."""
    cust_cookies = register_and_login("AI Fallback User", "ai_fallback@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Random inquiry",
            "description": "Question about something completely unrelated.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )
    ticket_id = create_res.json()["ticket_id"]

    supp_cookies = register_and_login("AI Support 2", "ai_supp2@example.com")
    support_user = db_session.query(User).filter(User.email == "ai_supp2@example.com").first()
    support_user.role_id = 2
    db_session.commit()

    # Mock AI returning hallucinated category and priority
    mock_hallucinated_data = {
        "summary": "Non-standard request",
        "suggested_category": "CompletelyFakeCategory",
        "suggested_priority": "SuperUltraUrgent",
        "sentiment": "UnknownSentiment",
        "suggestion_reason": "Invalid fields should fallback safely.",
    }

    with patch("app.services.ai_service._call_ai_api", return_value=mock_hallucinated_data):
        ai_res = client.post(f"/api/tickets/{ticket_id}/ai/analyze", cookies=supp_cookies)
        assert ai_res.status_code == 200
        data = ai_res.json()
        # Invalid values are safely rejected and fall back to None without crashing
        assert data["suggested_category"] is None
        assert data["suggested_priority"] is None
        assert data["sentiment"] is None
        assert data["summary"] == "Non-standard request"


def test_ai_provider_failure_does_not_break_ticket_viewing(client, db_session, seed_data, register_and_login):
    """The application handles an AI provider failure without breaking normal ticket viewing."""
    # 1. Customer creates ticket
    cust_cookies = register_and_login("Viewing User", "ai_view@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Payment gateway error",
            "description": "Card transaction failed at checkout.",
            "category_id": 2,
            "priority_id": 2,
        },
        cookies=cust_cookies,
    )
    ticket_id = create_res.json()["ticket_id"]

    supp_cookies = register_and_login("AI Support 3", "ai_supp3@example.com")
    support_user = db_session.query(User).filter(User.email == "ai_supp3@example.com").first()
    support_user.role_id = 2
    db_session.commit()

    # 2. Simulate AI provider being down (e.g. 503 or network failure)
    with patch("app.services.ai_service._call_ai_api", side_effect=Exception("OpenAI API Down")):
        ai_res = client.post(f"/api/tickets/{ticket_id}/ai/analyze", cookies=supp_cookies)
        # AI endpoint fails with 500/error
        assert ai_res.status_code in [500, 502, 503]

    # 3. Normal ticket viewing continues to work flawlessly
    ticket_view = client.get(f"/api/tickets/{ticket_id}", cookies=cust_cookies)
    assert ticket_view.status_code == 200
    assert ticket_view.json()["title"] == "Payment gateway error"
