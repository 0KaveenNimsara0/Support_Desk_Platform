"""Exercise atomic writes and eager-loaded response mapping."""
import pytest
from sqlalchemy import event
from app.db.unit_of_work import transactional
from app.repositories import help_repo, ticket_repo
from app.models.help_faq import HelpFaq
from app.mappers.response_mapper import to_ticket_dto


def faq_values(question):
    return {"category": "General", "question": question, "answer": "Answer", "is_published": True}


def test_nested_writes_rollback_together(db_session):
    @transactional
    def inner(db):
        help_repo.create(db, faq_values("Second"))

    @transactional
    def outer(db):
        help_repo.create(db, faq_values("First"))
        inner(db)
        raise ValueError("DTO construction failed")

    with pytest.raises(ValueError):
        outer(db_session)
    assert db_session.query(HelpFaq).count() == 0
    assert "application_transaction" not in db_session.info


def test_nested_writes_commit_once(db_session, monkeypatch):
    commits = []
    real_commit = db_session.commit
    def commit():
        commits.append(True)
        real_commit()
    monkeypatch.setattr(db_session, "commit", commit)

    @transactional
    def inner(db):
        help_repo.create(db, faq_values("Second"))

    @transactional
    def outer(db):
        help_repo.create(db, faq_values("First"))
        inner(db)

    outer(db_session)
    assert len(commits) == 1
    assert db_session.query(HelpFaq).count() == 2


def test_ticket_list_mapping_requires_no_queries(client, db_session, seed_data, register_and_login):
    register_and_login("Owner", "mapping@example.com")
    for index in range(3):
        response = client.post("/api/tickets/", json={"title": f"Ticket {index}",
            "description": "Detailed test description", "category_id": 1, "priority_id": 1})
        assert response.status_code == 201
        ticket_id = response.json()["ticket_id"]
        assert client.post(f"/api/tickets/{ticket_id}/messages", json={"message": "Test message"}).status_code == 201
    db_session.expire_all()
    tickets, total = ticket_repo.get_all(db_session)
    assert total == 3
    queries = []
    def count_query(*args):
        queries.append(True)
    event.listen(db_session.bind, "before_cursor_execute", count_query)
    try:
        mapped = [to_ticket_dto(ticket) for ticket in tickets]
        assert all(ticket.messages[0].sender_name == "Owner" for ticket in mapped)
        assert queries == []
    finally:
        event.remove(db_session.bind, "before_cursor_execute", count_query)
