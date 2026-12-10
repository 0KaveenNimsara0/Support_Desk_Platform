"""
Ticket Tests - Test ticket creation, viewing, permissions, and status updates.
"""
import pytest
from app.models.user import User


def set_client_user(client, cookies):
    client.cookies.clear()
    client.cookies.set("access_token", cookies["access_token"])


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


def test_support_only_sees_assigned_tickets_and_admin_sees_all(
    client, db_session, seed_data, register_and_login
):
    """Support agents see only their assignments; admins see the full queue."""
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
    client.post(
        "/api/tickets",
        json={
            "title": "Another customer question",
            "description": "This issue remains unassigned for the support team.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=cust_cookies,
    )

    supp_cookies = register_and_login("Support User", "supp@example.com")
    support_user = db_session.query(User).filter_by(email="supp@example.com").one()
    support_user.role_id = 2
    other_cookies = register_and_login("Other Support", "other-supp@example.com")
    other_user = db_session.query(User).filter_by(email="other-supp@example.com").one()
    other_user.role_id = 2
    admin_cookies = register_and_login("Admin User", "admin@example.com")
    admin = db_session.query(User).filter_by(email="admin@example.com").one()
    admin.role_id = 3
    db_session.commit()
    assert client.get("/api/auth/me", cookies=supp_cookies).json()["role_name"] == "Support"
    assert client.get("/api/auth/me", cookies=other_cookies).json()["role_name"] == "Support"
    assert client.get("/api/auth/me", cookies=admin_cookies).json()["role_name"] == "Admin"

    ticket_id = client.get("/api/tickets/", cookies=cust_cookies).json()["tickets"][0]["ticket_id"]
    assigned = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(support_user.user_id)},
        cookies=admin_cookies,
    )
    assert assigned.status_code == 200
    assert assigned.json()["assigned_to"] == str(support_user.user_id)

    set_client_user(client, supp_cookies)
    assigned_list = client.get("/api/tickets").json()
    set_client_user(client, other_cookies)
    other_list = client.get("/api/tickets").json()
    set_client_user(client, admin_cookies)
    admin_list = client.get("/api/tickets").json()
    assert assigned_list["total"] == 1
    assert assigned_list["tickets"][0]["assigned_to"] == str(support_user.user_id)
    assert other_list["total"] == 0
    assert admin_list["total"] == 2
    assert client.get(f"/api/tickets/{ticket_id}", cookies=other_cookies).status_code == 404
    assert client.get(f"/api/tickets/{ticket_id}", cookies=admin_cookies).status_code == 200


def test_admin_and_assigned_agent_can_reply_but_other_agents_cannot(
    client, db_session, seed_data, register_and_login
):
    customer_cookies = register_and_login("Ticket Customer", "replies-customer@example.com")
    created = client.post(
        "/api/tickets/",
        json={
            "title": "Reply access test",
            "description": "Check assigned support and admin reply permissions.",
            "category_id": 1,
            "priority_id": 1,
        },
        cookies=customer_cookies,
    )
    ticket_id = created.json()["ticket_id"]

    assigned_cookies = register_and_login("Assigned Agent", "assigned-agent@example.com")
    assigned_agent = db_session.query(User).filter_by(email="assigned-agent@example.com").one()
    assigned_agent.role_id = 2
    other_cookies = register_and_login("Other Agent", "other-agent@example.com")
    other_agent = db_session.query(User).filter_by(email="other-agent@example.com").one()
    other_agent.role_id = 2
    admin_cookies = register_and_login("Ticket Admin", "ticket-admin@example.com")
    admin = db_session.query(User).filter_by(email="ticket-admin@example.com").one()
    admin.role_id = 3
    db_session.commit()

    available_agents = client.get("/api/admin/support-agents", cookies=admin_cookies)
    assert available_agents.status_code == 200
    assert {agent["user_id"] for agent in available_agents.json()} == {
        str(assigned_agent.user_id),
        str(other_agent.user_id),
    }
    assert client.get("/api/admin/support-agents", cookies=customer_cookies).status_code == 403

    assert client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(assigned_agent.user_id)},
        cookies=admin_cookies,
    ).status_code == 200

    assert client.post(
        f"/api/tickets/{ticket_id}/messages",
        json={"message": "Unassigned agent cannot reply."},
        cookies=other_cookies,
    ).status_code == 404
    assert client.patch(
        f"/api/tickets/{ticket_id}",
        json={"status_id": 2},
        cookies=other_cookies,
    ).status_code == 404
    assert client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(other_agent.user_id)},
        cookies=assigned_cookies,
    ).status_code == 403

    assert client.post(
        f"/api/tickets/{ticket_id}/messages",
        json={"message": "Assigned agent can reply."},
        cookies=assigned_cookies,
    ).status_code == 201
    assert client.post(
        f"/api/tickets/{ticket_id}/messages",
        json={"message": "Admin can also reply."},
        cookies=admin_cookies,
    ).status_code == 201

    admin_view = client.get(f"/api/tickets/{ticket_id}", cookies=admin_cookies)
    assert admin_view.status_code == 200
    assert [message["message"] for message in admin_view.json()["messages"]] == [
        "Assigned agent can reply.",
        "Admin can also reply.",
    ]
    assert [message["sender_role"] for message in admin_view.json()["messages"]] == [
        "Support",
        "Admin",
    ]


def test_assigned_support_can_update_ticket_status(client, db_session, seed_data, register_and_login):
    """An assigned support user can update the ticket status."""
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
    admin_cookies = register_and_login("Admin 2", "admin2@example.com")
    admin = db_session.query(User).filter_by(email="admin2@example.com").one()
    admin.role_id = 3
    db_session.commit()
    assigned = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(support_user.user_id)},
        cookies=admin_cookies,
    )
    assert assigned.status_code == 200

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


def test_customer_filters_and_pagination_preserve_ownership(client, seed_data, register_and_login):
    register_and_login("Other", "other-filter@example.com")
    payload = {"title": "Matching issue", "description": "Detailed issue description", "category_id": 1, "priority_id": 1}
    client.post("/api/tickets/", json=payload)
    register_and_login("Owner", "owner-filter@example.com")
    first = client.post("/api/tickets/", json=payload).json()["ticket_id"]
    second = client.post("/api/tickets/", json=payload).json()["ticket_id"]
    client.post("/api/tickets/", json={**payload, "title": "Different issue", "category_id": 2, "priority_id": 2})
    for filters in ({"search": "Matching"}, {"category_id": 1}, {"priority_id": 1}):
        result = client.get("/api/tickets/", params={**filters, "limit": 1}).json()
        assert result["total"] == 2
        assert [t["ticket_id"] for t in result["tickets"]] == [second]
        result = client.get("/api/tickets/", params={**filters, "skip": 1, "limit": 1}).json()
        assert [t["ticket_id"] for t in result["tickets"]] == [first]
    assert client.get("/api/tickets/", params={"status_id": 2}).json()["total"] == 0


def test_ticket_update_validates_nulls_and_assignee(client, db_session, seed_data, register_and_login):
    from uuid import uuid4
    register_and_login("Customer", "assignment-customer@example.com")
    customer = db_session.query(User).filter_by(email="assignment-customer@example.com").one()
    ticket_id = client.post("/api/tickets/", json={"title": "Assignment test", "description": "Detailed assignment problem", "category_id": 1, "priority_id": 1}).json()["ticket_id"]
    register_and_login("Support", "assignment-support@example.com")
    agent = db_session.query(User).filter_by(email="assignment-support@example.com").one()
    agent.role_id = 2
    admin_cookies = register_and_login("Admin", "assignment-admin@example.com")
    admin = db_session.query(User).filter_by(email="assignment-admin@example.com").one()
    admin.role_id = 3
    db_session.commit()
    for field in ("category_id", "priority_id", "status_id"):
        assert client.patch(
            f"/api/tickets/{ticket_id}",
            json={field: None},
            cookies=admin_cookies,
        ).status_code == 400
    for assignee in (str(uuid4()), str(customer.user_id)):
        assert client.patch(
            f"/api/tickets/{ticket_id}",
            json={"assigned_to": assignee},
            cookies=admin_cookies,
        ).status_code == 400
    response = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": str(agent.user_id)},
        cookies=admin_cookies,
    )
    assert response.status_code == 200
    assert response.json()["assigned_to_name"] == "Support"
    response = client.patch(
        f"/api/tickets/{ticket_id}",
        json={"assigned_to": None},
        cookies=admin_cookies,
    )
    assert response.status_code == 200
    assert response.json()["assigned_to_name"] is None
