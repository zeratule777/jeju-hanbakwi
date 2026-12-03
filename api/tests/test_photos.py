"""관광지 사진: 서버가 사진 파일을 내주고, 응답의 사진 주소가 완성된 주소인지. (docs/api.md 의 image_url 약속)"""

from config import settings
from services.photos import PHOTO_DIR


def test_photo_files_are_served(client):
    # 68곳 모두 사진(마지막 4곳은 TourAPI 한국관광공사 사진)이 들어 있고, 서버가 /photos/… 로 내줍니다.
    assert len(list(PHOTO_DIR.glob("S0*.jpg"))) == 68
    res = client.get("/photos/S001.jpg")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/jpeg"
    assert client.get("/photos/없는사진.jpg").status_code == 404


def test_short_photo_path_becomes_full_address(client, repo):
    repo.spots[0]["image_url"] = "/photos/S001.jpg"
    first = client.get("/spots").json()["items"][0]
    # 테스트 클라이언트의 요청 주소(http://testserver)가 앞에 붙습니다.
    assert first["image_url"] == "http://testserver/photos/S001.jpg"
    assert client.get("/spots/1").json()["image_url"] == "http://testserver/photos/S001.jpg"
    # 원본 데이터는 바꾸지 않습니다(다음 요청에 주소가 두 번 붙지 않게).
    assert repo.spots[0]["image_url"] == "/photos/S001.jpg"


def test_public_api_url_is_used_when_set(client, repo, monkeypatch):
    # 배포 서버에서는 요청 주소가 http 로 보일 수 있어, 정해 둔 https 주소를 붙입니다.
    monkeypatch.setattr(settings, "public_api_url", "https://api.example.com")
    repo.spots[0]["image_url"] = "/photos/S001.jpg"
    assert client.get("/spots/1").json()["image_url"] == "https://api.example.com/photos/S001.jpg"


def test_other_photo_values_are_left_alone(client, repo):
    repo.spots[0]["image_url"] = "https://upload.wikimedia.org/a.jpg"  # 바깥 사진
    repo.spots[1]["image_url"] = "/foreigner-spots/udo.jpg"  # 웹이 내주는 사진
    items = client.get("/spots").json()["items"]
    assert items[0]["image_url"] == "https://upload.wikimedia.org/a.jpg"
    assert items[1]["image_url"] == "/foreigner-spots/udo.jpg"
    assert items[2]["image_url"] is None  # 사진 없음 → 화면이 대체 그림
