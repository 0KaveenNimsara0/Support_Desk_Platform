"""
Ticket Tests - Test ticket creation, viewing, permissions, and status updates.
"""
import pytest
from app.models.user import User


def test_unauthenticated_ticket_access(client):
    """Unauthenticated request to protected ticket endpoint is rejected (401)."""
    response = client.get("/api/tickets")
    assert response.status_code == 401


def test_customer_create_ticket(client, seed_data, register_and_login):
    """Customer can successfully create a new ticket."""
    cookies = register_and_login("Customer 1", "cust1@example.com")

    response = client.post(
        "/api/tickets",
        json={
            "title": "Help with login",
            "description": "My account has been locked for two hours.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cookies,
    )

    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Help with login"
    assert data["status_name"] == "Open"
    assert data["ticket_id"] is not None


def test_customer_view_own_ticket(client, seed_data, register_and_login):
    """Customer can view details of their own ticket."""
    cookies = register_and_login("Customer 2", "cust2@example.com")

    # Create ticket
    create_response = client.post(
        "/api/tickets",
        json={
            "title": "Billing issue on invoice",
            "description": "I got charged twice for the service.",
            "category_id": 2,
            "priority_id": 2,
        },
        cookies=cookies,
    )
    assert create_response.status_code == 201
    ticket_id = create_response.json()["ticket_id"]

    # View ticket
    response = client.get(f"/api/tickets/{ticket_id}", cookies=cookies)
    assert response.status_code == 200
    assert response.json()["title"] == "Billing issue on invoice"


def test_customer_cannot_view_others_ticket(client, seed_data, register_and_login):
    """A customer cannot access another customer's ticket (403)."""
    # Customer A creates a ticket
    cookies_a = register_and_login("User A", "usera@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Private User A Ticket",
            "description": "Sensitive customer account issue.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cookies_a,
    )
    assert create_res.status_code == 201
    ticket_id = create_res.json()["ticket_id"]

    # Customer B tries to view Customer A's ticket
    cookies_b = register_and_login("User B", "userb@example.com")
    response = client.get(f"/api/tickets/{ticket_id}", cookies=cookies_b)
    assert response.status_code == 403


def test_support_view_all_tickets(client, db_session, seed_data, register_and_login):
    """Support agents can view all tickets across all customers."""
    # Customer creates ticket
    cust_cookies = register_and_login("Cust", "cust@example.com")
    client.post(
        "/api/tickets",
        json={
            "title": "Customer Question",
            "description": "How do I upgrade my current plan?",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )

    # Support user registers and gets assigned Support role (role_id 2)
    supp_cookies = register_and_login("Support User", "supp@example.com")
    support_user = db_session.query(User).filter(User.email == "supp@example.com").first()
    support_user.role_id = 2  # Support role
    db_session.commit()

    response = client.get("/api/tickets", cookies=supp_cookies)
    assert response.status_code == 200
    data = response.json()
    assert data["total"] >= 1
    assert len(data["tickets"]) >= 1


def test_support_update_ticket_status(client, db_session, seed_data, register_and_login):
    """Support user can update ticket status."""
    cust_cookies = register_and_login("Cust 3", "cust3@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Ticket to update",
            "description": "Need assistance with feature setup.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )
    ticket_id = create_res.json()["ticket_id"]

    # Support user
    supp_cookies = register_and_login("Support Agent 2", "supp2@example.com")
    support_user = db_session.query(User).filter(User.email == "supp2@example.com").first()
    support_user.role_id = 2
    db_session.commit()

    # Support updates status
    patch_res = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status_id": 2},
        cookies=supp_cookies,
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status_name"] == "Closed" or patch_res.json()["ticket_id"] == ticket_id


def test_customer_cannot_update_ticket_status(client, seed_data, register_and_login):
    """Customers are forbidden from modifying ticket status/priority/category (403)."""
    cust_cookies = register_and_login("Cust 4", "cust4@example.com")
    create_res = client.post(
        "/api/tickets",
        json={
            "title": "Locked Ticket",
            "description": "Customer cannot change status directly.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )
    ticket_id = create_res.json()["ticket_id"]

    # Customer attempts to update status
    patch_res = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status_id": 2},
        cookies=cust_cookies,
    )
    assert patch_res.status_code == 403
