"""다른 주소의 웹이 이 서버를 불러도 되는지(CORS). 허용하면 응답에 Access-Control-Allow-Origin 이 붙습니다."""
import pytest

ALLOW = "access-control-allow-origin"


@pytest.mark.parametrize("origin", [
    "http://localhost:3000",
    "http://127.0.0.1:51234",                                        # Flutter 웹은 포트가 바뀜
    "https://jeju-hanbakwi-28506o57n-zeratule777-3547.vercel.app",   # Vercel 미리보기 주소
])
def test_allowed_origins(client, origin):
    res = client.get("/health", headers={"Origin": origin})
    assert res.headers.get(ALLOW) == origin


@pytest.mark.parametrize("origin", [
    "https://evil.example.com",
    "https://jeju-hanbakwi-evil-site-zeratule777-3547.vercel.app",   # 배포번호 자리에 '-' 는 안 됨
    "https://jeju-hanbakwi-abc-zeratule777-3547.vercel.app.evil.com", # 뒤에 다른 주소를 붙인 것
    "http://jeju-hanbakwi-28506o57n-zeratule777-3547.vercel.app",    # https 가 아님
])
def test_blocked_origins(client, origin):
    res = client.get("/health", headers={"Origin": origin})
    assert ALLOW not in res.headers


def test_preflight_for_preview(client):
    """사진 · 목록을 부르기 전에 브라우저가 묻는 사전 요청(OPTIONS)도 통과해야 합니다."""
    origin = "https://jeju-hanbakwi-28506o57n-zeratule777-3547.vercel.app"
    res = client.options("/spots", headers={"Origin": origin, "Access-Control-Request-Method": "GET"})
    assert res.status_code == 200
    assert res.headers.get(ALLOW) == origin
