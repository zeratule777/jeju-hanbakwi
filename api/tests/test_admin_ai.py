"""관리자 AI 도우미(/admin/ai/proposals): AI 답을 규칙으로 거르고, 아무것도 저장하지 않는지. (docs/api.md)

AI 는 부르지 않습니다. services/chat.py 의 call_gemini 를 정해 둔 답을 돌려주는 가짜로 바꿔 끼웁니다.
"""

import json

import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User
from services import admin_ai, chat
from tests.fakes import ADMIN_ID, USER_ID


@pytest.fixture(autouse=True)
def setup(monkeypatch):
    monkeypatch.setattr(settings, "admin_emails", ["boss@example.com"])
    monkeypatch.setattr(settings, "gemini_api_key", "test-key")


@pytest.fixture
def as_admin(client):
    main.app.dependency_overrides[get_current_user] = lambda: User(id=ADMIN_ID, email="boss@example.com")
    return client


def ai_says(monkeypatch, answer: dict | str):
    """AI 가 answer 를 답하게 하고, 받은 요청을 적어 둡니다."""
    calls = []
    text = answer if isinstance(answer, str) else json.dumps(answer, ensure_ascii=False)

    def fake(payload, model, api_key, timeout=None):
        calls.append(payload)
        return {"candidates": [{"content": {"parts": [{"text": text}]}, "finishReason": "STOP"}]}

    monkeypatch.setattr(chat, "call_gemini", fake)
    return calls


def post(client, kind="spots", instruction="정리해 줘"):
    return client.post("/admin/ai/proposals", json={"kind": kind, "instruction": instruction})


def test_needs_admin(client, monkeypatch):
    ai_says(monkeypatch, {"proposals": []})
    assert post(client).status_code == 401
    main.app.dependency_overrides[get_current_user] = lambda: User(id=USER_ID, email="traveler@gmail.com")
    assert post(client).status_code == 403


def test_good_proposals_pass_and_nothing_is_saved(as_admin, monkeypatch, repo):
    before = [dict(s) for s in repo.spots]
    calls = ai_says(monkeypatch, {
        "summary": "세 가지 안",
        "proposals": [
            {"op": "add", "target": None, "fields": {"title": "비자림", "category": "관광지", "area": "동부", "theme_tags": ["숲"]}, "reason": "추가"},
            {"op": "update", "target": 2, "fields": {"one_liner": "용암 동굴"}, "reason": "글 정리"},
            {"op": "hide", "target": 3, "fields": {}, "reason": "숨김"},
        ],
    })
    res = post(as_admin, instruction="비자림 추가하고 정리해 줘")
    assert res.status_code == 200
    body = res.json()
    assert body["summary"] == "세 가지 안" and body["dropped"] == []
    add, update, hide = body["proposals"]
    assert add == {"op": "add", "target": None, "name": "비자림", "before": None, "reason": "추가",
                   "fields": {"title": "비자림", "category": "관광지", "area": "동부", "theme_tags": ["숲"]}}
    assert update["fields"] == {"one_liner": "용암 동굴"} and update["before"] == {"one_liner": "만장굴 한 줄 소개입니다."}
    assert hide["fields"] == {"hidden": True} and hide["name"] == "협재해수욕장"
    assert repo.spots == before   # 저장하지 않음
    # AI 에게 지시와 지금 목록을 보냄(사진 주소는 보내지 않고 있는지만)
    system = calls[0]["systemInstruction"]["parts"][0]["text"]
    assert "만장굴" in system and '"has_photo": false' in system
    assert calls[0]["contents"][0]["parts"][0]["text"] == "비자림 추가하고 정리해 줘"


@pytest.mark.parametrize("raw, why", [
    ({"op": "delete", "target": 1}, "알 수 없는 작업"),
    ({"op": "update", "target": 999, "fields": {"one_liner": "x"}}, "없는 곳"),
    ({"op": "update", "target": 1, "fields": {"category": "우주"}}, "분류"),
    ({"op": "update", "target": 1, "fields": {"lat": 37.5}}, "lat"),
    ({"op": "update", "target": 1, "fields": {"one_liner": "성산일출봉 한 줄 소개입니다."}}, "바뀌는 것이 없음"),
    ({"op": "update", "target": 1, "fields": {"image_url": "https://x.example/a.jpg"}}, "바뀌는 것이 없음"),
    ({"op": "add", "fields": {"title": "새 곳", "category": "관광지"}}, "area"),
    ({"op": "add", "fields": {"title": "만장굴", "category": "관광지", "area": "동부"}}, "이미 목록에"),
    ({"op": "restore", "target": 1}, "이미 보이고"),
], ids=["op", "no-id", "choice", "lat", "same", "photo-locked", "required", "duplicate", "already"])
def test_bad_proposals_are_dropped_with_reason(as_admin, monkeypatch, raw, why):
    ai_says(monkeypatch, {"summary": "", "proposals": [raw]})
    body = post(as_admin).json()
    assert body["proposals"] == []
    assert len(body["dropped"]) == 1 and why in body["dropped"][0]


def test_photo_fields_are_removed_from_add(as_admin, monkeypatch):
    ai_says(monkeypatch, {"proposals": [{"op": "add", "fields": {
        "title": "비자림", "category": "관광지", "area": "동부", "image_url": "https://x.example/a.jpg", "hidden": True}}]})
    fields = post(as_admin).json()["proposals"][0]["fields"]
    assert "image_url" not in fields and "hidden" not in fields


def test_foreigner_add_checks_slug(as_admin, monkeypatch):
    new = {"ko": "비자림", "roman": "Bijarim", "en": "Bijarim Forest", "area": "동부", "kind": "숲"}
    ai_says(monkeypatch, {"proposals": [
        {"op": "add", "fields": {**new, "slug": "seongsan", "ko": "새 이름"}},   # 이미 있는 slug
        {"op": "add", "fields": {**new, "slug": "bijarim"}},
        {"op": "add", "fields": {**new, "slug": "bijarim", "ko": "또 비자림"}},  # 같은 답 안에서 겹침
        {"op": "update", "target": 1, "fields": {"slug": "new-slug", "tip_ko": "해 뜰 때"}},   # slug 는 못 바꿈
    ]})
    body = post(as_admin, kind="foreigner-spots").json()
    assert [p["op"] for p in body["proposals"]] == ["add", "update"]
    assert body["proposals"][1]["fields"] == {"tip_ko": "해 뜰 때"}
    assert len(body["dropped"]) == 2 and all("slug" in d for d in body["dropped"])


def test_at_most_ten(as_admin, monkeypatch):
    many = [{"op": "update", "target": i, "fields": {"one_liner": f"새 글 {i}"}} for i in range(1, 12)]
    ai_says(monkeypatch, {"proposals": many})
    body = post(as_admin).json()
    assert len(body["proposals"]) == admin_ai.MAX_PROPOSALS
    assert any("10개까지" in d for d in body["dropped"])


def test_ai_errors(as_admin, monkeypatch):
    ai_says(monkeypatch, "이건 JSON 이 아님")
    assert post(as_admin).status_code == 502
    ai_says(monkeypatch, "```json\n{\"summary\": \"울타리\", \"proposals\": []}\n```")
    assert post(as_admin).json()["summary"] == "울타리"
    monkeypatch.setattr(settings, "gemini_api_key", "")
    assert post(as_admin).status_code == 503


def test_request_rules(as_admin, monkeypatch):
    ai_says(monkeypatch, {"proposals": []})
    assert as_admin.post("/admin/ai/proposals", json={"kind": "users", "instruction": "x"}).status_code == 422
    assert post(as_admin, instruction="").status_code == 422
    assert post(as_admin, instruction="가" * 501).status_code == 422
