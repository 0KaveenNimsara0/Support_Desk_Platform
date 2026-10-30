"""Behavior checks for application boundaries and detached response data."""
import pytest
import jwt
from uuid import uuid4
from app.core.config import settings
from app.core.errors import AuthenticationFailed, NotFound, InvalidInput
from app.core.security import create_access_token
from app.services import auth_service, lookup_service
from app.repositories import user_repo
from app.mappers.response_mapper import to_user_dto
from app.schemas.common_schema import RoleOut


@pytest.mark.parametrize("subject", [None, 123, "not-a-uuid", [], {}])
def test_session_rejects_invalid_subject(db_session, subject):
    token = jwt.encode({"sub": subject}, settings.JWT_SECRET, algorithm="HS256")
    with pytest.raises(AuthenticationFailed, match="Invalid token"):
        auth_service.resolve_session_user(db_session, token)


def test_session_missing_user(db_session):
    with pytest.raises(NotFound, match="User not found"):
        auth_service.resolve_session_user(db_session, create_access_token(uuid4()))


def test_inactive_session_user(db_session, seed_data, register_and_login):
    register_and_login("Inactive", "inactive-session@example.com")
    user = user_repo.get_by_email(db_session, "inactive-session@example.com")
    user.is_active = False
    db_session.commit()
    with pytest.raises(InvalidInput, match="Inactive user"):
        auth_service.resolve_session_user(db_session, create_access_token(user.user_id))


def test_lookup_returns_detached_dtos(db_session, seed_data):
    roles = lookup_service.get_roles(db_session)
    db_session.expunge_all()
    assert all(isinstance(role, RoleOut) for role in roles)
    assert {role.role_name for role in roles} == {"Customer", "Support", "Admin"}


def test_user_mapping_after_detach(db_session, seed_data, register_and_login):
    register_and_login("Reader", "detached@example.com")
    db_session.expire_all()
    user = user_repo.get_by_email(db_session, "detached@example.com")
    db_session.expunge_all()
    assert to_user_dto(user).role_name == "Customer"
