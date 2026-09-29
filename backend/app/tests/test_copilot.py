import pytest


def test_copilot_chat_requires_auth(client):
    """Ensure unauthenticated users cannot access AI copilot chat."""
    res = client.post("/api/ai/chat", json={"message": "Hello"})
    assert res.status_code == 401


def test_copilot_chat_and_history_lifecycle(client, seed_data, register_and_login):
    """Ensure user can chat with copilot, retrieve history sessions, and delete a session."""
    cookies = register_and_login("Copilot User", "copilot_test@example.com")

    # 1. Send first chat message
    res1 = client.post(
        "/api/ai/chat",
        json={"message": "Can you summarize duplicate billing policy?"},
        cookies=cookies,
    )
    assert res1.status_code == 200
    data1 = res1.json()
    assert "reply" in data1
    assert "session_id" in data1
    session_id = data1["session_id"]
    assert len(data1["reply"]) > 0

    # 2. Send follow-up in the same session
    res2 = client.post(
        "/api/ai/chat",
        json={
            "session_id": session_id,
            "message": "And how long does the refund take?",
        },
        cookies=cookies,
    )
    assert res2.status_code == 200
    assert res2.json()["session_id"] == session_id

    # 3. Retrieve history sessions
    hist_res = client.get("/api/ai/history", cookies=cookies)
    assert hist_res.status_code == 200
    sessions = hist_res.json()
    assert len(sessions) >= 1
    target_session = next((s for s in sessions if s["session_id"] == session_id), None)
    assert target_session is not None
    assert len(target_session["messages"]) == 4  # 2 user msgs + 2 assistant msgs

    # 4. Delete the session
    del_res = client.delete(f"/api/ai/history/{session_id}", cookies=cookies)
    assert del_res.status_code == 200

    # 5. Confirm session is gone from history
    hist_res2 = client.get("/api/ai/history", cookies=cookies)
    assert not any(s["session_id"] == session_id for s in hist_res2.json())
