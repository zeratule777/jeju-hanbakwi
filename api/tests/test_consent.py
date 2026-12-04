"""개인정보 동의(/me/consent)와, 동의가 없으면 챗봇(/chat)을 못 쓰는 것. (docs/api.md, docs/privacy.md)

로그인은 auth.get_current_user 를 가짜 사용자로, AI 는 services.chat.call_gemini 를 가짜로 바꿔 끼웁니다.
"""

import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User
from services import chat
from services.consent import CONSENT_VERSION

ASK = {"lang": "en", "messages": [{"role": "user", "text": "What is 몸국?"}]}


def login_as(user_id: str):
    main.app.dependency_overrides[get_current_user] = lambda: User(id=user_id, email=f"{user_id}@example.com")


@pytest.fixture
def ai_calls(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    calls = []

    def fake(payload, model, api_key, timeout=None):
        calls.append(payload)
        return {"candidates": [{"content": {"parts": [{"text": "답"}]}, "finishReason": "STOP"}]}

    monkeypatch.setattr(chat, "call_gemini", fake)
    return calls


def test_login_required(client):
    assert client.get("/me/consent").status_code == 401
    assert client.post("/me/consent", json={"version": CONSENT_VERSION}).status_code == 401
    assert client.delete("/me/consent").status_code == 401


def test_first_login_has_no_consent(client):
    login_as("u1")
    body = client.get("/me/consent").json()
    assert body == {"version": CONSENT_VERSION, "agreed": False, "agreed_at": None}


def test_agree_is_saved_with_version_and_time(client, repo):
    login_as("u1")
    response = client.post("/me/consent", json={"version": CONSENT_VERSION})
    assert response.status_code == 201
    assert response.json()["agreed"] is True
    assert client.get("/me/consent").json()["agreed"] is True
    [row] = repo.consents
    assert row["user_id"] == "u1" and row["version"] == CONSENT_VERSION and row["agreed_at"]


def test_agree_twice_keeps_one_row(client, repo):
    login_as("u1")
    first = client.post("/me/consent", json={"version": CONSENT_VERSION}).json()
    second = client.post("/me/consent", json={"version": CONSENT_VERSION}).json()
    assert len(repo.consents) == 1 and first["agreed_at"] == second["agreed_at"]


def test_old_version_is_409_and_not_saved(client, repo):
    login_as("u1")
    assert client.post("/me/consent", json={"version": "2000-01-01"}).status_code == 409
    assert repo.consents == []


@pytest.mark.parametrize("body", [{}, {"version": ""}, {"version": "x" * 41}])
def test_bad_body_is_422(client, body):
    login_as("u1")
    assert client.post("/me/consent", json=body).status_code == 422


def test_user_id_in_body_is_ignored(client, repo):
    """본문에 남의 ID 를 넣어도 로그인한 사람(u1)으로만 적습니다."""
    login_as("u1")
    client.post("/me/consent", json={"version": CONSENT_VERSION, "user_id": "u2"})
    assert [r["user_id"] for r in repo.consents] == ["u1"]


def test_consent_is_per_user(client):
    login_as("u1")
    client.post("/me/consent", json={"version": CONSENT_VERSION})
    login_as("u2")
    assert client.get("/me/consent").json()["agreed"] is False


def test_old_version_consent_does_not_count(client, repo):
    """동의서 버전이 오르면 예전 동의로는 인정하지 않습니다."""
    repo.add_consent("u1", "2000-01-01")
    login_as("u1")
    assert client.get("/me/consent").json()["agreed"] is False


def test_withdraw_keeps_record_and_only_mine(client, repo):
    login_as("u2")
    client.post("/me/consent", json={"version": CONSENT_VERSION})
    login_as("u1")
    client.post("/me/consent", json={"version": CONSENT_VERSION})
    assert client.delete("/me/consent").status_code == 204
    assert client.get("/me/consent").json()["agreed"] is False
    mine = [r for r in repo.consents if r["user_id"] == "u1"]
    other = [r for r in repo.consents if r["user_id"] == "u2"]
    assert mine[0]["withdrawn_at"] and other[0]["withdrawn_at"] is None   # 지우지 않고 철회 시각만 · 남의 것은 그대로


# ---------- 챗봇 앞의 문지기 ----------

def test_chat_without_consent_is_403_and_ai_not_called(client, repo, ai_calls):
    login_as("u1")
    response = client.post("/chat", json=ASK)
    assert response.status_code == 403
    assert ai_calls == [] and repo.chat_usage == []   # AI 도 안 부르고 무료 횟수도 안 셈


def test_chat_after_consent_then_withdraw(client, ai_calls):
    login_as("u1")
    client.post("/me/consent", json={"version": CONSENT_VERSION})
    assert client.post("/chat", json=ASK).status_code == 200
    client.delete("/me/consent")
    assert client.post("/chat", json=ASK).status_code == 403
    client.post("/me/consent", json={"version": CONSENT_VERSION})   # 다시 동의하면 다시 됨
    assert client.post("/chat", json=ASK).status_code == 200
    assert len(ai_calls) == 2
