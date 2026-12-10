# Isolate tests from developer credentials, live databases and paid AI providers.
import os
os.environ.update({
    "DATABASE_URL": "sqlite:///:memory:",
    "JWT_SECRET": "test-only-signing-key-not-for-production-12345",
    "COOKIE_SECURE": "false",
    "COOKIE_SAMESITE": "lax",
    "AI_API_KEY": "",
    "AI_BASE_URL": "",
})

import pytest
from sqlalchemy import create_engine, BigInteger, Integer
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient
from typing import Generator

from app.database import Base
from app.main import app as fastapi_app
from app.db.session import get_db
from app.models.notification_job import NotificationJob
from app.models.user import User
# Import all models to ensure they are registered with Base.metadata
import app.models  # noqa: F401


from sqlalchemy.pool import StaticPool

@pytest.fixture(scope="function")
def db_engine():
    """Create a fresh in-memory SQLite database for each test function."""
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    # SQLite autoincrement compatibility:
    # Convert BigInteger primary keys to Integer for SQLite so AUTOINCREMENT works
    for table in Base.metadata.tables.values():
        for column in table.columns:
            if column.primary_key and isinstance(column.type, BigInteger):
                column.type = BigInteger().with_variant(Integer, "sqlite")

    Base.metadata.create_all(bind=engine)
    yield engine
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def db_session(db_engine) -> Generator:
    """Create a new database session for each test function."""
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=db_engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture(scope="function")
def client(db_session) -> Generator:
    """FastAPI TestClient with overridden get_db dependency."""
    def override_get_db():
        yield db_session

    fastapi_app.dependency_overrides[get_db] = override_get_db
    with TestClient(fastapi_app) as test_client:
        yield test_client
    fastapi_app.dependency_overrides.clear()


@pytest.fixture(scope="function")
def seed_data(db_session):
    """Seed initial lookup data needed for tests."""
    from app.models.role import Role
    from app.models.ticketCategory import TicketCategory
    from app.models.ticketPrioritey import TicketPriority
    from app.models.ticketStatus import TicketStatus
    from app.models.sentiments import Sentiment

    # Roles
    db_session.add_all([
        Role(role_name="Customer"),
        Role(role_name="Support"),
        Role(role_name="Admin"),
    ])

    # Categories
    db_session.add_all([
        TicketCategory(category_name="Technical"),
        TicketCategory(category_name="Billing"),
    ])

    # Priorities
    db_session.add_all([
        TicketPriority(priority_name="Low", priority_level=1),
        TicketPriority(priority_name="High", priority_level=3),
    ])

    # Statuses
    db_session.add_all([
        TicketStatus(status_name="Open"),
        TicketStatus(status_name="Closed"),
    ])

    # Sentiments
    db_session.add_all([
        Sentiment(sentiment_name="Neutral"),
    ])

    db_session.commit()


@pytest.fixture(scope="function")
def register_and_login(client, db_session):
    """Create an established, verified test account and return auth cookies."""
    def _register_and_login(name: str, email: str, password: str = "password123"):
        # Register user
        register_data = {
            "name": name,
            "email": email,
            "password": password,
        }
        reg_res = client.post("/api/auth/register", json=register_data)
        assert reg_res.status_code == 201

        user = db_session.query(User).filter_by(email=email.lower()).one()
        user.email_verified = True
        user.pending_email = None
        user.email_otp_hash = None
        user.email_otp_expires_at = None
        user.email_otp_sent_at = None
        db_session.query(NotificationJob).filter_by(
            recipient_id=user.user_id,
            event_type="email_verification",
        ).delete(synchronize_session=False)
        db_session.commit()

        # Login
        login_data = {
            "email": email,
            "password": password,
        }
        response = client.post("/api/auth/login", json=login_data)
        assert response.status_code == 200
        return response.cookies

    return _register_and_login
