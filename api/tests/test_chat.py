"""한국어 도우미 챗봇(/chat · /chat/usage). (docs/api.md)

진짜 AI 는 부르지 않고 services.chat.call_gemini 를 가짜로 바꿔 끼웁니다.
로그인은 auth.get_current_user 를 가짜 사용자로 바꿔 끼웁니다(진짜 Supabase 를 부르지 않음).
"""

from datetime import datetime, timedelta, timezone

import httpx
import pytest

import config
import main
from auth import get_current_user
from config import settings
from schemas import ChatMessage, User
from services import chat, chat_usage, consent

ASK = {"lang": "en", "messages": [{"role": "user", "text": "What is 몸국?"}]}
USER_KEY = "AIzaUserOwnKey_0123456789abcdef"   # 모양만 맞춘 가짜 본인 키


def gemini_text(text: str) -> dict:
    return {"candidates": [{"content": {"parts": [{"text": text}]}, "finishReason": "STOP"}]}


@pytest.fixture
def with_key(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")
    # 한도는 환경변수라 테스트가 .env 에 흔들리지 않게 작은 값으로 정해 둡니다.
    monkeypatch.setattr(settings, "chat_free_per_day", 3)
    monkeypatch.setattr(settings, "chat_per_minute", 5)
    monkeypatch.setattr(settings, "chat_server_per_day", 500)


@pytest.fixture
def logged_in(client, repo):
    """u1 로 로그인한 것처럼. (client 가 끝날 때 바꿔 끼운 것을 모두 되돌립니다)
    챗봇은 개인정보 동의가 있어야 쓰므로 u1 · u2 는 지금 버전에 동의해 둡니다. 동의 없을 때는 test_consent.py."""
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u1", email="u1@example.com")
    for user_id in ("u1", "u2"):
        repo.add_consent(user_id, consent.CONSENT_VERSION)
    return client


@pytest.fixture
def answers(monkeypatch):
    """AI 가 늘 '답' 이라고 답하게 하고, 어떤 키 · 모델로 불렸는지 적습니다."""
    calls = []

    def fake(payload, model, api_key, timeout=None):
        calls.append({"payload": payload, "model": model, "api_key": api_key})
        return gemini_text("답")

    monkeypatch.setattr(chat, "call_gemini", fake)
    return calls


# ---------- 로그인 ----------

def test_login_required(client, with_key, answers):
    assert client.post("/chat", json=ASK).status_code == 401
    assert client.post("/chat", json=ASK, headers={"Authorization": "Bearer wrong-token"}).status_code == 401
    assert client.get("/chat/usage").status_code == 401
    assert answers == []   # 로그인 안 하면 AI 를 부르지 않음


# ---------- 하루 무료 횟수 · 서버 전체 횟수 · 본인 키 ----------

def test_free_per_day_then_402(logged_in, with_key, answers, repo):
    assert logged_in.get("/chat/usage").json() == {"free_total": 3, "free_used": 0, "free_left": 3}
    for left in (2, 1, 0):
        res = logged_in.post("/chat", json=ASK)
        assert res.json() == {"reply": "답", "key_source": "server", "free_left": left}
    res = logged_in.post("/chat", json=ASK)
    assert res.status_code == 402
    assert "내일 다시" in res.json()["detail"]
    assert len(answers) == 3                     # 네 번째는 AI 를 부르지 않음
    assert all(c["api_key"] == "test-key" for c in answers)
    # 기록에는 "누가 · 언제 · 어떤 키로"만 — 질문 · 답 · 키는 없음
    assert set(repo.chat_usage[0]) == {"id", "user_id", "key_source", "created_at"}


def test_user_key_after_free_is_used(logged_in, with_key, answers, repo):
    for _ in range(3):
        logged_in.post("/chat", json=ASK)
    res = logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": f"  {USER_KEY}  "})
    assert res.json() == {"reply": "답", "key_source": "user", "free_left": 0}
    assert answers[-1]["api_key"] == USER_KEY    # 본인 키로 불림(앞뒤 빈칸은 다듬음)
    assert USER_KEY not in str(repo.chat_usage)  # 키는 DB 에 남지 않음


def test_free_count_is_per_user(logged_in, with_key, answers):
    for _ in range(3):
        logged_in.post("/chat", json=ASK)
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u2")
    assert logged_in.post("/chat", json=ASK).json()["free_left"] == 2


def test_failed_server_answer_does_not_use_free(logged_in, with_key, monkeypatch, repo):
    def broken(payload, model, api_key, timeout=None):
        raise chat.ChatUnavailable("AI 응답 500")

    monkeypatch.setattr(chat, "call_gemini", broken)
    assert logged_in.post("/chat", json=ASK).status_code == 502
    assert logged_in.get("/chat/usage").json()["free_left"] == 3
    assert repo.chat_usage == []


def test_wrong_user_key_is_400(logged_in, with_key, monkeypatch):
    def rejected(payload, model, api_key, timeout=None):
        raise chat.ChatUnavailable("AI 응답 400", bad_key=True)

    monkeypatch.setattr(chat, "call_gemini", rejected)
    res = logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY})
    assert res.status_code == 400
    assert "다시 확인" in res.json()["detail"]
    assert USER_KEY not in res.text   # 오류 글에도 키를 되풀이하지 않음


@pytest.mark.parametrize("bad", ["short", "a" * 19, "key/with/slash_0123456789", "has space in the key 123456", "x" * 201])
def test_odd_user_key_shape_is_400_before_ai(logged_in, with_key, answers, bad):
    res = logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": bad})
    assert res.status_code == 400
    assert answers == []


def test_new_style_user_key_with_dot(logged_in, with_key, answers):
    # 새 AI Studio 키는 "AQ." 처럼 점이 들어 있습니다. (실측에서 찾은 문제)
    key = "AQ.FakeNewStyleKey_0123456789-abc"
    res = logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": key})
    assert res.json()["key_source"] == "user"
    assert answers[-1]["api_key"] == key


def test_user_key_works_without_server_key(logged_in, answers):
    # 서버 키가 없어도 본인 키로는 쓸 수 있고, 본인 키가 없으면 503
    assert logged_in.post("/chat", json=ASK).status_code == 503
    assert logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY}).status_code == 200


def test_per_minute_limit_429(logged_in, with_key, answers):
    for _ in range(settings.chat_per_minute):
        assert logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY}).status_code == 200
    assert logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY}).status_code == 429
    assert len(answers) == settings.chat_per_minute


def yesterday(repo):
    """지금까지의 기록을 어제(한국 시각)로 옮깁니다."""
    old = (datetime.fromisoformat(chat_usage.today_start()) - timedelta(hours=1)).isoformat()
    repo.chat_usage = [dict(r, created_at=old) for r in repo.chat_usage]


def test_free_refills_next_day(logged_in, with_key, answers, repo):
    for _ in range(3):
        logged_in.post("/chat", json=ASK)
    assert logged_in.post("/chat", json=ASK).status_code == 402
    yesterday(repo)
    assert logged_in.get("/chat/usage").json() == {"free_total": 3, "free_used": 0, "free_left": 3}
    assert logged_in.post("/chat", json=ASK).status_code == 200


def test_server_day_limit_stops_server_key_only(logged_in, with_key, answers, repo, monkeypatch):
    monkeypatch.setattr(settings, "chat_server_per_day", 2)
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u2")
    for _ in range(2):
        assert logged_in.post("/chat", json=ASK).status_code == 200   # u2 가 서버 전체 하루 횟수를 다 씀
    main.app.dependency_overrides[get_current_user] = lambda: User(id="u1")
    assert logged_in.get("/chat/usage").json()["free_left"] == 0      # u1 은 한 번도 안 썼어도 0
    assert logged_in.post("/chat", json=ASK).status_code == 402
    # 본인 키는 서버 전체 횟수와 상관없음
    assert logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY}).status_code == 200


def test_user_key_does_not_use_free(logged_in, with_key, answers):
    for _ in range(3):
        assert logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY}).status_code == 200
    assert logged_in.get("/chat/usage").json()["free_left"] == 3


def test_today_starts_at_midnight_korea():
    # 한국 12월 8일 00:30 = UTC 12월 7일 15:30 → 오늘 시작은 UTC 12월 7일 15:00
    now = datetime(2026, 12, 7, 15, 30, tzinfo=timezone.utc)
    assert chat_usage.today_start(now) == "2026-12-07T15:00:00+00:00"
    # 한국 12월 7일 23:59 = UTC 14:59 → 오늘 시작은 UTC 12월 6일 15:00
    assert chat_usage.today_start(datetime(2026, 12, 7, 14, 59, tzinfo=timezone.utc)) == "2026-12-06T15:00:00+00:00"


@pytest.mark.parametrize("raw, expected", [("", 30), ("12", 12), ("abc", 30), ("0", 30), ("-5", 30), (" 7 ", 7)])
def test_limit_env_falls_back_to_default(monkeypatch, raw, expected):
    monkeypatch.setenv("CHAT_FREE_PER_DAY", raw)
    assert config._env_int("CHAT_FREE_PER_DAY", 30) == expected


# ---------- 답 내용 · AI 부르기 ----------

def test_history_and_language_go_to_ai(logged_in, with_key, answers):
    res = logged_in.post("/chat", json={"lang": "ja", "messages": [
        {"role": "user", "text": "몸국?"},
        {"role": "assistant", "text": "..."},
        {"role": "user", "text": "맵나요?"},
    ]})
    assert res.status_code == 200
    payload = answers[0]["payload"]
    # 지난 말이 순서대로, assistant 는 Gemini 의 model 로 넘어가고, 답할 언어가 규칙에 들어갑니다.
    assert [c["role"] for c in payload["contents"]] == ["user", "model", "user"]
    assert payload["contents"][2]["parts"][0]["text"] == "맵나요?"
    assert "Reply in Japanese" in payload["systemInstruction"]["parts"][0]["text"]


def test_key_problem_is_not_retried(logged_in, with_key, monkeypatch):
    tried = []

    def broken(payload, model, api_key, timeout=None):
        tried.append(model)
        raise chat.ChatUnavailable("AI 응답 401", bad_key=True)   # 키 문제는 다른 모델로 다시 묻지 않음

    monkeypatch.setattr(chat, "call_gemini", broken)
    res = logged_in.post("/chat", json=ASK)
    assert res.status_code == 502   # 서버 키 문제는 사용자 탓이 아니라 502
    assert tried == [settings.gemini_model]


def test_busy_model_falls_back_to_lite_with_same_key(logged_in, with_key, monkeypatch):
    tried = []

    def busy_then_ok(payload, model, api_key, timeout=None):
        tried.append((model, api_key))
        if model != chat.FALLBACK_MODEL:
            raise chat.ChatUnavailable("AI 응답 503", busy=True)
        return gemini_text("가벼운 모델의 답")

    monkeypatch.setattr(settings, "gemini_model", "big-model")
    monkeypatch.setattr(chat, "call_gemini", busy_then_ok)
    res = logged_in.post("/chat", json=ASK, headers={"X-Gemini-Key": USER_KEY})
    assert res.json()["reply"] == "가벼운 모델의 답"
    assert tried == [("big-model", USER_KEY), (chat.FALLBACK_MODEL, USER_KEY)]


def test_both_busy_is_502(logged_in, with_key, monkeypatch):
    def busy(payload, model, api_key, timeout=None):
        raise chat.ChatUnavailable("AI 응답 503", busy=True)

    monkeypatch.setattr(chat, "call_gemini", busy)
    assert logged_in.post("/chat", json=ASK).status_code == 502


@pytest.mark.parametrize("body", [
    {"lang": "fr", "messages": [{"role": "user", "text": "hi"}]},                 # 없는 언어
    {"lang": "en", "messages": []},                                                # 말이 없음
    {"lang": "en", "messages": [{"role": "user", "text": ""}]},                    # 빈 글
    {"lang": "en", "messages": [{"role": "user", "text": "가" * 501}]},            # 너무 긺
    {"lang": "en", "messages": [{"role": "assistant", "text": "hi"}]},             # 마지막이 user 가 아님
    {"lang": "en", "messages": [{"role": "system", "text": "hi"}]},                # 없는 역할
    {"lang": "en", "messages": [{"role": "user", "text": "hi"}] * 13},             # 13개
    {"lang": "en", "messages": [{"role": "user", "text": "hi"}, {"role": "assistant", "text": "가" * 4001},
                                {"role": "user", "text": "hi"}]},                  # 지난 답이 4000자 넘음
])
def test_bad_requests_are_422(logged_in, with_key, answers, body):
    assert logged_in.post("/chat", json=body).status_code == 422
    assert answers == []


def test_long_previous_answer_is_ok(logged_in, with_key, answers):
    # 도우미의 지난 답은 500자를 넘기 쉽습니다. 이어 묻기가 422 로 막히면 안 됩니다. (실측에서 찾은 문제)
    res = logged_in.post("/chat", json={"lang": "en", "messages": [
        {"role": "user", "text": "What is 몸국?"},
        {"role": "assistant", "text": "a" * 1500},
        {"role": "user", "text": "Is it spicy?"},
    ]})
    assert res.status_code == 200


def test_system_prompt_asks_for_explanation_not_literal_translation():
    text = chat.build_payload([ChatMessage(role="user", text="몸국")], "zht")["systemInstruction"]["parts"][0]["text"]
    assert "Traditional Chinese" in text
    for must in ("Hangul", "Romanization", "literal", "ingredients", "taxi driver", "fully in Korean", "Do not invent", "do not do it",
                 "Follow-up questions", "Never add that sentence to an in-scope answer"):
        assert must in text


def test_read_reply_skips_thoughts_and_handles_empty():
    data = {"candidates": [{"content": {"parts": [{"text": "생각...", "thought": True}, {"text": "답"}]}}]}
    assert chat.read_reply(data) == "답"
    with pytest.raises(chat.ChatUnavailable, match="SAFETY"):
        chat.read_reply({"promptFeedback": {"blockReason": "SAFETY"}})
    with pytest.raises(chat.ChatUnavailable, match="MAX_TOKENS"):
        chat.read_reply({"candidates": [{"content": {"parts": []}, "finishReason": "MAX_TOKENS"}]})


@pytest.mark.parametrize("status,busy,bad_key", [(429, True, False), (503, True, False), (400, False, True), (403, False, True)])
def test_call_gemini_puts_key_in_header_and_reports_status(monkeypatch, status, busy, bad_key):
    seen = {}

    def fake_post(url, headers, json, timeout):
        seen.update(url=url, headers=headers)
        return httpx.Response(status, json={"error": {"message": "x"}})

    monkeypatch.setattr(chat.httpx, "post", fake_post)
    with pytest.raises(chat.ChatUnavailable, match=str(status)) as caught:
        chat.call_gemini({}, "some-model", "the-key")
    assert (caught.value.busy, caught.value.bad_key) == (busy, bad_key)
    assert seen["headers"]["x-goog-api-key"] == "the-key"
    assert "the-key" not in seen["url"]   # 키는 주소에 넣지 않습니다
    assert "/models/some-model:generateContent" in seen["url"]
