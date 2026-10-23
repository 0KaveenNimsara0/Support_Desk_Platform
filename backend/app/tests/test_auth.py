"""
Auth Tests - Test registration, login, logout, and token authentication.
"""
import pytest


def test_register_new_user(client, seed_data):
    """Registration succeeds for a new email address."""
    response = client.post("/api/auth/register", json={
        "name": "New User",
        "email": "new@example.com",
        "password": "password123",
    })
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "new@example.com"
    assert data["role_name"] == "Customer"
    # Password hash should never be leaked in response
    assert "password_hash" not in data


def test_register_duplicate_email(client, seed_data):
    """Registration rejects a duplicate email with HTTP 400."""
    client.post("/api/auth/register", json={
        "name": "User 1",
        "email": "duplicate@example.com",
        "password": "password123",
    })
    response = client.post("/api/auth/register", json={
        "name": "User 2",
        "email": "duplicate@example.com",
        "password": "password123",
    })
    assert response.status_code == 400


def test_login_success(client, seed_data):
    """Login succeeds with correct credentials and returns an access_token cookie."""
    client.post("/api/auth/register", json={
        "name": "Login User",
        "email": "login@example.com",
        "password": "password123",
    })
    response = client.post("/api/auth/login", json={
        "email": "login@example.com",
        "password": "password123",
    })
    assert response.status_code == 200
    assert "access_token" in response.cookies
    assert "access_token" not in response.json()
    assert "httponly" in response.headers["set-cookie"].lower()
    assert client.get("/api/auth/me").status_code == 200


def test_login_fail_wrong_password(client, seed_data):
    """Login fails with an incorrect password (HTTP 401)."""
    client.post("/api/auth/register", json={
        "name": "User",
        "email": "wrongpass@example.com",
        "password": "password123",
    })
    response = client.post("/api/auth/login", json={
        "email": "wrongpass@example.com",
        "password": "wrongpassword",
    })
    assert response.status_code == 401


def test_auth_me_authenticated(client, seed_data, register_and_login):
    """/api/auth/me returns the user profile when authenticated."""
    cookies = register_and_login("Auth User", "auth@example.com")
    response = client.get("/api/auth/me", cookies=cookies)
    assert response.status_code == 200
    assert response.json()["email"] == "auth@example.com"


def test_auth_me_unauthenticated(client):
    """An unauthenticated request to a protected endpoint is rejected with HTTP 401."""
    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_logout(client, seed_data, register_and_login):
    """Logout clears the session cookie."""
    cookies = register_and_login("Logout User", "logout@example.com")
    response = client.post("/api/auth/logout", cookies=cookies)
    assert response.status_code == 200
    assert "max-age=0" in response.headers["set-cookie"].lower()
    assert client.get("/api/auth/me").status_code == 401
