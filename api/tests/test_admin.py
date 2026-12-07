"""관리자 모드(/admin, /me)와 숨김 · 이용 정지가 일반 주소에 미치는 것. (docs/api.md 의 /admin)

로그인은 auth.get_current_user 를 가짜 사용자로 바꿔 끼웁니다. 관리자는 settings.admin_emails 로 정합니다.
"""

import pytest

import main
from auth import get_current_user
from config import settings
from schemas import User
from services import consent
from tests.fakes import ADMIN_ID, OTHER_ID, USER_ID

ADMIN = User(id=ADMIN_ID, email="Boss@Example.com")   # 대소문자가 달라도 관리자
TRAVELER = User(id=USER_ID, email="traveler@gmail.com")


@pytest.fixture(autouse=True)
def admin_emails(monkeypatch):
    monkeypatch.setattr(settings, "admin_emails", ["boss@example.com"])


def login(user: User) -> None:
    main.app.dependency_overrides[get_current_user] = lambda: user


@pytest.fixture
def as_admin(client):
    login(ADMIN)
    return client


# ---------------------------------------------------------------- 문지기

def test_admin_needs_login(client):
    assert client.get("/admin/spots").status_code == 401


@pytest.mark.parametrize("path", ["/admin/spots", "/admin/foreigner-spots", "/admin/users"])
def test_admin_is_403_for_normal_user(client, path):
    login(TRAVELER)
    assert client.get(path).status_code == 403


def test_me_tells_admin_and_suspended(client, repo):
    login(ADMIN)
    assert client.get("/me").json() == {"id": ADMIN_ID, "email": "Boss@Example.com", "is_admin": True, "suspended": False}
    login(TRAVELER)
    repo.set_suspended(USER_ID, True)
    body = client.get("/me").json()
    assert body["is_admin"] is False and body["suspended"] is True


# ---------------------------------------------------------------- 탐색 관광지

def test_admin_spots_cursor_and_search(as_admin):
    first = as_admin.get("/admin/spots", params={"size": 5}).json()
    assert [s["id"] for s in first["items"]] == [1, 2, 3, 4, 5] and first["next_cursor"] == 5
    assert set(first) == {"items", "next_cursor"}   # 쪽 번호 · 전체 개수는 주지 않음
    second = as_admin.get("/admin/spots", params={"size": 5, "cursor": 5}).json()
    assert [s["id"] for s in second["items"]] == [6, 7, 8, 9, 10] and second["next_cursor"] == 10
    last = as_admin.get("/admin/spots", params={"size": 5, "cursor": 10}).json()
    assert [s["id"] for s in last["items"]] == [11, 12] and last["next_cursor"] is None   # 끝
    found = as_admin.get("/admin/spots", params={"q": "폭포"}).json()
    assert [s["title"] for s in found["items"]] == ["천지연폭포"] and found["next_cursor"] is None


def test_add_spot_checks_required_and_choices(as_admin):
    assert as_admin.post("/admin/spots", json={"title": "새 오름"}).status_code == 422          # 분류 · 지역 없음
    bad = {"title": "새 오름", "category": "관광지", "area": "우도"}
    assert as_admin.post("/admin/spots", json=bad).status_code == 422                          # 없는 지역
    ok = {"title": "새 오름", "category": "관광지", "area": "동부", "theme_tags": ["오름"]}
    response = as_admin.post("/admin/spots", json=ok)
    assert response.status_code == 201
    spot = response.json()
    assert spot["source"] == "admin" and spot["hidden"] is False
    assert as_admin.get(f"/spots/{spot['id']}").status_code == 200   # 일반 주소에도 바로 나옴


def test_patch_spot_changes_only_sent_fields(as_admin, repo):
    response = as_admin.patch("/admin/spots/4", json={"one_liner": "폭포 앞 산책"})
    assert response.status_code == 200
    spot = repo.get_spot(4)
    assert spot["one_liner"] == "폭포 앞 산책" and spot["title"] == "천지연폭포"   # 안 보낸 칸은 그대로
    assert as_admin.patch("/admin/spots/4", json={}).status_code == 400
    assert as_admin.patch("/admin/spots/4", json={"title": None}).status_code == 422
    assert as_admin.patch("/admin/spots/4", json={"theme_tags": ["없는테마"]}).status_code == 422
    assert as_admin.patch("/admin/spots/999", json={"indoor": True}).status_code == 404


def test_hidden_spot_leaves_public_list_and_comes_back(as_admin):
    assert as_admin.patch("/admin/spots/1", json={"hidden": True}).json()["hidden"] is True
    public = as_admin.get("/spots").json()
    assert 1 not in [s["id"] for s in public["items"]] and public["total"] == 11
    assert as_admin.get("/spots/1").status_code == 404
    only_hidden = as_admin.get("/admin/spots", params={"hidden": "true"}).json()
    assert [s["id"] for s in only_hidden["items"]] == [1]   # 관리자 목록에서는 보임
    as_admin.patch("/admin/spots/1", json={"hidden": False})   # 되돌리기
    assert as_admin.get("/spots/1").status_code == 200


# ---------------------------------------------------------------- 외국인 명소

NEW_FOREIGNER = {"slug": "hallasan", "ko": "한라산", "roman": "Hallasan", "en": "Hallasan Mountain",
                 "area": "제주시", "kind": "오름·산"}


def test_admin_foreigner_list_cursor(as_admin):
    first = as_admin.get("/admin/foreigner-spots", params={"size": 3}).json()
    assert [s["id"] for s in first["items"]] == [1, 2, 3] and first["next_cursor"] == 3
    rest = as_admin.get("/admin/foreigner-spots", params={"size": 3, "cursor": 3}).json()
    assert [s["id"] for s in rest["items"]] == [4] and rest["next_cursor"] is None


def test_users_cursor_is_signup_number(as_admin):
    # 최근 가입 순(3, 2, 1번). 커서는 사용자 id(UUID)가 아니라 가입 순서 번호
    first = as_admin.get("/admin/users", params={"size": 2}).json()
    assert [u["id"] for u in first["items"]] == [OTHER_ID, USER_ID] and first["next_cursor"] == 2
    rest = as_admin.get("/admin/users", params={"size": 2, "cursor": 2}).json()
    assert [u["id"] for u in rest["items"]] == [ADMIN_ID] and rest["next_cursor"] is None


def test_admin_foreigner_list_search(as_admin):
    body = as_admin.get("/admin/foreigner-spots", params={"q": "seong"}).json()
    assert [s["slug"] for s in body["items"]] == ["seongsan"] and body["next_cursor"] is None
    assert "gallery" not in body["items"][0] and body["items"][0]["hidden"] is False


def test_add_foreigner_spot(as_admin):
    response = as_admin.post("/admin/foreigner-spots", json=NEW_FOREIGNER)
    assert response.status_code == 201
    assert response.json()["map_query"] == "한라산"   # 비우면 한글 이름으로 찾음
    assert as_admin.get("/foreigner-spots/hallasan").status_code == 200
    assert as_admin.post("/admin/foreigner-spots", json=NEW_FOREIGNER).status_code == 409   # 같은 slug


@pytest.mark.parametrize("change", [
    {"slug": "Halla San"},          # slug 모양
    {"kind": "공원"},               # 정해 둔 종류 밖
    {"area": "우도"},               # 정해 둔 권역 밖
    {"image_url": "/etc/passwd"},   # 사진 경로 모양
    {"en": ""},                     # 필수 칸이 비었음
])
def test_add_foreigner_spot_rejects_bad_fields(as_admin, change):
    assert as_admin.post("/admin/foreigner-spots", json={**NEW_FOREIGNER, **change}).status_code == 422


def test_hide_foreigner_spot(as_admin):
    response = as_admin.patch("/admin/foreigner-spots/1", json={"hidden": True, "blurb_en": "Sunrise peak."})
    assert response.status_code == 200 and response.json()["blurb_en"] == "Sunrise peak."
    assert "seongsan" not in [s["slug"] for s in as_admin.get("/foreigner-spots").json()["items"]]
    assert as_admin.get("/foreigner-spots/seongsan").status_code == 404
    as_admin.patch("/admin/foreigner-spots/1", json={"hidden": False})
    assert as_admin.get("/foreigner-spots/seongsan").status_code == 200


def test_foreigner_slug_cannot_be_changed(as_admin, repo):
    # slug 는 고칠 수 있는 칸이 아니라 무시됩니다(보낸 칸이 없으므로 400).
    assert as_admin.patch("/admin/foreigner-spots/1", json={"slug": "other"}).status_code == 400
    assert repo.get_foreigner_spot("seongsan") is not None


# ---------------------------------------------------------------- 사용자

def test_users_newest_first_and_search(as_admin, repo):
    repo.add_chat_usage(USER_ID, "server")
    body = as_admin.get("/admin/users").json()
    assert [u["id"] for u in body["items"]] == [OTHER_ID, USER_ID, ADMIN_ID] and body["next_cursor"] is None
    assert body["items"][1]["chat_count"] == 1
    found = as_admin.get("/admin/users", params={"q": "gmail"}).json()
    assert [u["email"] for u in found["items"]] == ["traveler@gmail.com"]


def test_email_search_treats_underscore_as_letter():
    # LIKE 의 _ (아무 한 글자)를 글자 그대로 찾게 바꿉니다. 로컬 서버에서 ex_mple → 0건 확인.
    from repo import clean_email_word, email_like
    assert email_like(clean_email_word("ex_mple")) == "*ex\\_mple*"
    assert email_like(clean_email_word("a%b,c")) == "*abc*"   # 필터 문법 기호는 지움


def test_suspend_and_release(as_admin):
    response = as_admin.patch(f"/admin/users/{USER_ID}", json={"suspended": True})
    assert response.status_code == 200 and response.json()["suspended"] is True
    assert as_admin.patch(f"/admin/users/{USER_ID}", json={"suspended": False}).json()["suspended"] is False


def test_suspend_errors(as_admin):
    assert as_admin.patch(f"/admin/users/{ADMIN_ID}", json={"suspended": True}).status_code == 400   # 자기 자신
    assert as_admin.patch("/admin/users/00000000-0000-0000-0000-0000000000ff", json={"suspended": True}).status_code == 404
    assert as_admin.patch("/admin/users/not-a-uuid", json={"suspended": True}).status_code == 422


def test_suspended_user_cannot_chat_but_consent_works(client, repo):
    repo.add_consent(USER_ID, consent.CONSENT_VERSION)
    repo.set_suspended(USER_ID, True)
    login(TRAVELER)
    ask = {"lang": "en", "messages": [{"role": "user", "text": "Hi"}]}
    # 403(동의 없음)과 나눠 423 — 화면이 동의 창 대신 '이용 정지' 안내를 보이게
    assert client.post("/chat", json=ask).status_code == 423
    assert client.get("/chat/usage").status_code == 423
    # 동의 · 보기 · 철회는 정지돼도 됨(막는 곳은 챗봇). 동의까지 막으면 화면이 '저장 실패'만 보여 줌
    assert client.post("/me/consent", json={"version": consent.CONSENT_VERSION}).status_code == 201
    assert client.get("/me/consent").status_code == 200
    assert client.delete("/me/consent").status_code == 204
