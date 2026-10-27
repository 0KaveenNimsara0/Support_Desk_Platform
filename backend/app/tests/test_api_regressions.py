"""API contracts, role boundaries and persisted CRUD regression coverage."""
import pytest
from app.models.user import User

TICKET = {"title": "Cannot access account", "description": "Account remains locked after password reset", "category_id": 1, "priority_id": 1}
ARTICLE = {"title": "Account recovery guide", "content": "Follow these steps to recover your account.", "tag_ids": []}

@pytest.fixture
def customer(client, seed_data, register_and_login):
    register_and_login("Customer", "regression@example.com")
    return client

@pytest.fixture
def staff(customer, db_session):
    user = db_session.query(User).filter_by(email="regression@example.com").one()
    user.role_id = 2
    db_session.commit()
    return customer

@pytest.mark.parametrize("field,value", [("name", "A"), ("name", "x" * 101), ("email", "invalid"), ("password", "short")])
def test_registration_rejects_invalid_fields(client, seed_data, field, value):
    response = client.post("/api/auth/register", json={"name": "Valid User", "email": "valid@example.com", "password": "password123", field: value})
    assert response.status_code == 422
    assert any(error["loc"][-1] == field for error in response.json()["detail"])

@pytest.mark.parametrize("path", ["/api/tickets/", "/api/articles/", "/api/ai/history"])
def test_private_lists_require_session(client, path):
    assert client.get(path).status_code == 401

@pytest.mark.parametrize("field,value,expected", [("title", "tiny", 422), ("title", "x" * 201, 422), ("description", "short", 422), ("category_id", 999, 400), ("priority_id", 999, 400)])
def test_ticket_rejects_invalid_input_without_persisting(customer, field, value, expected):
    response = customer.post("/api/tickets/", json={**TICKET, field: value})
    assert response.status_code == expected
    assert customer.get("/api/tickets/").json()["total"] == 0

@pytest.mark.parametrize("params", [{"skip": -1}, {"limit": 0}, {"limit": 101}])
def test_ticket_pagination_bounds(customer, params):
    assert customer.get("/api/tickets/", params=params).status_code == 422

@pytest.mark.parametrize("method,path,payload", [("post", "/api/articles/", ARTICLE), ("put", "/api/articles/999", ARTICLE), ("delete", "/api/articles/999", None)])
def test_customer_cannot_author_articles(customer, method, path, payload):
    assert customer.request(method, path, json=payload).status_code == 403

def test_article_crud_persists_and_searches(staff):
    created = staff.post("/api/articles/", json=ARTICLE)
    assert created.status_code == 201
    article_id = created.json()["article_id"]
    assert staff.get(f"/api/articles/{article_id}").json()["title"] == ARTICLE["title"]
    assert staff.get("/api/articles/", params={"search": "recovery"}).json()["total"] == 1
    assert staff.get("/api/articles/", params={"search": "unmatched"}).json()["total"] == 0
    assert staff.put(f"/api/articles/{article_id}", json={"title": "Updated recovery guide"}).status_code == 200
    assert staff.get(f"/api/articles/{article_id}").json()["title"] == "Updated recovery guide"
    assert staff.delete(f"/api/articles/{article_id}").status_code == 200
    assert staff.get(f"/api/articles/{article_id}").status_code == 404

@pytest.mark.parametrize("method", ["get", "put", "delete"])
def test_missing_article_is_not_found(staff, method):
    kwargs = {"json": ARTICLE} if method == "put" else {}
    assert staff.request(method, "/api/articles/99999", **kwargs).status_code == 404

def test_staff_cannot_create_customer_ticket(staff):
    assert staff.post("/api/tickets/", json=TICKET).status_code == 403

def test_missing_ticket_is_not_found(customer):
    assert customer.get("/api/tickets/99999").status_code == 404

def test_profile_name_persists(customer):
    assert customer.patch("/api/auth/profile", json={"name": "  Updated Name  "}).status_code == 200
    assert customer.get("/api/auth/me").json()["name"] == "Updated Name"

@pytest.mark.parametrize("payload", [{"new_password": "newpassword123"}, {"new_password": "newpassword123", "current_password": "incorrect"}])
def test_password_change_requires_current_secret(customer, payload):
    assert customer.patch("/api/auth/profile", json=payload).status_code == 400
    assert customer.post("/api/auth/login", json={"email": "regression@example.com", "password": "password123"}).status_code == 200

def test_password_change_replaces_login_secret(customer):
    assert customer.patch("/api/auth/profile", json={"current_password": "password123", "new_password": "newpassword123"}).status_code == 200
    customer.post("/api/auth/logout")
    assert customer.post("/api/auth/login", json={"email": "regression@example.com", "password": "password123"}).status_code == 401
    assert customer.post("/api/auth/login", json={"email": "regression@example.com", "password": "newpassword123"}).status_code == 200

def test_malformed_cookie_is_rejected(client):
    client.cookies.set("access_token", "invalid.jwt.token")
    assert client.get("/api/auth/me").status_code == 401

def test_disabled_account_cannot_login(customer, db_session):
    user = db_session.query(User).filter_by(email="regression@example.com").one()
    user.is_active = False
    db_session.commit()
    customer.post("/api/auth/logout")
    assert customer.post("/api/auth/login", json={"email": "regression@example.com", "password": "password123"}).status_code == 403

def test_other_customer_cannot_post_message(customer, register_and_login):
    ticket_id = customer.post("/api/tickets/", json=TICKET).json()["ticket_id"]
    register_and_login("Other", "other-regression@example.com")
    assert customer.post(f"/api/tickets/{ticket_id}/messages", json={"message": "Unauthorized reply"}).status_code == 403
