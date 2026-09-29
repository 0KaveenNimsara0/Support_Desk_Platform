import pytest
from app.models.help_faq import HelpFaq
from app.models.user import User
from app.models.role import Role
from app.core.security import get_password_hash


def test_help_info_endpoint(client, db_session):
    """Verify that GET /api/help/info returns dynamic FAQs from database."""
    # Seed a test FAQ in the DB session
    faq = HelpFaq(
        category="Test Category",
        question="What is this test?",
        answer="This is an automated test answer from database.",
        order_index=1,
        is_published=True,
    )
    db_session.add(faq)
    db_session.commit()

    response = client.get("/api/help/info")
    assert response.status_code == 200
    data = response.json()
    assert "system_status" in data
    assert data["system_status"]["api_status"] == "operational"
    assert "faq_categories" in data
    assert any(c["category"] == "Test Category" for c in data["faq_categories"])


def test_profile_update_requires_auth(client):
    """Ensure PATCH /api/auth/profile is rejected when unauthenticated."""
    response = client.patch("/api/auth/profile", json={"name": "New Name"})
    assert response.status_code == 401


def test_admin_can_create_and_delete_faq(client, db_session, seed_data):
    """Ensure only Admin can create, update, and delete FAQs."""
    # Create Admin user directly in DB
    admin_role = db_session.query(Role).filter(Role.role_name == "Admin").first()
    admin_user = User(
        name="Admin Tester",
        email="admintester@example.com",
        password_hash=get_password_hash("adminpassword123"),
        role_id=admin_role.role_id,
        is_active=True,
    )
    db_session.add(admin_user)
    db_session.commit()

    # Login as Admin
    login_res = client.post("/api/auth/login", json={
        "email": "admintester@example.com",
        "password": "adminpassword123",
    })
    assert login_res.status_code == 200
    cookies = login_res.cookies

    # 1. Admin creates FAQ
    create_res = client.post(
        "/api/help/faqs",
        json={
            "category": "Admin Category",
            "question": "How to configure workspace?",
            "answer": "Navigate to the admin settings panel.",
            "order_index": 1,
        },
        cookies=cookies,
    )
    assert create_res.status_code == 201
    faq_id = create_res.json()["faq_id"]

    # 2. Check that it is returned in GET /api/help/info
    info_res = client.get("/api/help/info")
    assert info_res.status_code == 200
    assert any(c["category"] == "Admin Category" for c in info_res.json()["faq_categories"])

    # 3. Admin updates FAQ
    update_res = client.put(
        f"/api/help/faqs/{faq_id}",
        json={"question": "How to configure dynamic workspace?"},
        cookies=cookies,
    )
    assert update_res.status_code == 200
    assert update_res.json()["question"] == "How to configure dynamic workspace?"

    # 4. Admin deletes FAQ
    del_res = client.delete(f"/api/help/faqs/{faq_id}", cookies=cookies)
    assert del_res.status_code == 200
