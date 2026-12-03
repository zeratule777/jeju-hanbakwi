"""한국어 도우미 챗봇(/chat). 진짜 AI 는 부르지 않고 services.chat.call_gemini 를 가짜로 바꿔 끼웁니다. (docs/api.md)"""

import httpx
import pytest

from config import settings
from schemas import ChatMessage
from services import chat

ASK = {"lang": "en", "messages": [{"role": "user", "text": "What is 몸국?"}]}


def gemini_text(text: str) -> dict:
    return {"candidates": [{"content": {"parts": [{"text": text}]}, "finishReason": "STOP"}]}


@pytest.fixture
def with_key(monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")


def test_no_key_is_503(client):
    res = client.post("/chat", json=ASK)
    assert res.status_code == 503
    assert "GEMINI_API_KEY" in res.json()["detail"]


def test_reply_comes_back(client, with_key, monkeypatch):
    seen = {}

    def fake(payload, model, timeout=None):
        seen["payload"] = payload
        return gemini_text("몸국 (Momguk) is a pork broth soup with seaweed.")

    monkeypatch.setattr(chat, "call_gemini", fake)
    res = client.post("/chat", json={"lang": "ja", "messages": [
        {"role": "user", "text": "몸국?"},
        {"role": "assistant", "text": "..."},
        {"role": "user", "text": "맵나요?"},
    ]})
    assert res.status_code == 200
    assert res.json() == {"reply": "몸국 (Momguk) is a pork broth soup with seaweed."}
    # 지난 말이 순서대로, assistant 는 Gemini 의 model 로 넘어가고, 답할 언어가 규칙에 들어갑니다.
    contents = seen["payload"]["contents"]
    assert [c["role"] for c in contents] == ["user", "model", "user"]
    assert contents[2]["parts"][0]["text"] == "맵나요?"
    assert "Reply in Japanese" in seen["payload"]["systemInstruction"]["parts"][0]["text"]


def test_ai_failure_is_502(client, with_key, monkeypatch):
    tried = []

    def broken(payload, model, timeout=None):
        tried.append(model)
        raise chat.ChatUnavailable("AI 응답 401")   # 키 문제는 다른 모델로 다시 묻지 않음

    monkeypatch.setattr(chat, "call_gemini", broken)
    res = client.post("/chat", json=ASK)
    assert res.status_code == 502
    assert res.json()["detail"] == "AI 응답 401"
    assert tried == [settings.gemini_model]


def test_busy_model_falls_back_to_lite(client, with_key, monkeypatch):
    tried = []

    def busy_then_ok(payload, model, timeout=None):
        tried.append(model)
        if model != chat.FALLBACK_MODEL:
            raise chat.ChatUnavailable("AI 응답 503", busy=True)
        return gemini_text("가벼운 모델의 답")

    monkeypatch.setattr(settings, "gemini_model", "big-model")
    monkeypatch.setattr(chat, "call_gemini", busy_then_ok)
    res = client.post("/chat", json=ASK)
    assert res.json() == {"reply": "가벼운 모델의 답"}
    assert tried == ["big-model", chat.FALLBACK_MODEL]


def test_both_busy_is_502(client, with_key, monkeypatch):
    def busy(payload, model, timeout=None):
        raise chat.ChatUnavailable("AI 응답 503", busy=True)

    monkeypatch.setattr(chat, "call_gemini", busy)
    assert client.post("/chat", json=ASK).status_code == 502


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
def test_bad_requests_are_422(client, with_key, body):
    assert client.post("/chat", json=body).status_code == 422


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


def test_call_gemini_puts_key_in_header_and_reports_status(monkeypatch, with_key):
    seen = {}

    def fake_post(url, headers, json, timeout):
        seen.update(url=url, headers=headers)
        return httpx.Response(429, json={"error": {"message": "quota"}})

    monkeypatch.setattr(chat.httpx, "post", fake_post)
    with pytest.raises(chat.ChatUnavailable, match="429") as caught:
        chat.call_gemini({}, "some-model")
    assert caught.value.busy   # 429 는 붐빔 → 다른 모델로 다시 물을 만함
    assert seen["headers"]["x-goog-api-key"] == "test-key"
    assert "test-key" not in seen["url"]   # 키는 주소에 넣지 않습니다
    assert "/models/some-model:generateContent" in seen["url"]


def test_long_previous_answer_is_ok(client, with_key, monkeypatch):
    # 도우미의 지난 답은 500자를 넘기 쉽습니다. 이어 묻기가 422 로 막히면 안 됩니다. (실측에서 찾은 문제)
    monkeypatch.setattr(chat, "call_gemini", lambda payload, model, timeout=None: gemini_text("ok"))
    res = client.post("/chat", json={"lang": "en", "messages": [
        {"role": "user", "text": "What is 몸국?"},
        {"role": "assistant", "text": "a" * 1500},
        {"role": "user", "text": "Is it spicy?"},
    ]})
    assert res.status_code == 200
