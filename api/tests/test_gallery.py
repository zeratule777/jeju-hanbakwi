"""외국인 명소 갤러리 사진. docs/api.md 의 ForeignerSpot.gallery 약속(곳마다 2~5장 · 완전한 주소 · 출처)을 지키는지 확인합니다."""

import json
import re
from pathlib import Path

from config import settings
from services.photos import GALLERY_DIR

ROOT = Path(__file__).parent.parent.parent
MIGRATION = ROOT / "supabase" / "migrations" / "011_foreigner_gallery.sql"


def _gallery_in_migration() -> dict[str, list[dict]]:
    """011 에 적힌 명소별 갤러리(사진 목록)."""
    rows = re.findall(r"\('([a-z0-9]+)', '(\[.*?\])'\)", MIGRATION.read_text(encoding="utf-8"))
    return {slug: json.loads(photos) for slug, photos in rows}


def test_gallery_files_are_served(client):
    res = client.get("/gallery/seongsan-1.jpg")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/jpeg"
    assert client.get("/gallery/없는사진.jpg").status_code == 404


def test_every_spot_has_two_to_five_photos():
    # 외국인 명소 20곳 모두, 곳마다 2~5장. DB(011)에 적힌 사진 파일이 실제로 있고, 남는 파일도 없습니다.
    gallery = _gallery_in_migration()
    assert len(gallery) == 20
    listed = set()
    for slug, photos in gallery.items():
        assert 2 <= len(photos) <= 5, slug
        for photo in photos:
            assert photo["image_url"].startswith("/gallery/")
            assert "공공누리" in photo["image_credit"]  # 사진마다 출처 표시가 의무
            assert photo["image_source_url"].startswith("https://")
            listed.add(photo["image_url"].removeprefix("/gallery/"))
    assert listed == {p.name for p in GALLERY_DIR.glob("*.jpg")}


def test_every_photo_has_a_credit_line():
    credits = (ROOT / "docs" / "photo-credits.md").read_text(encoding="utf-8")
    for photo in GALLERY_DIR.glob("*.jpg"):
        assert f"`{photo.name}`" in credits, photo.name


def test_gallery_addresses_are_completed(client, repo):
    detail = client.get("/foreigner-spots/seongsan").json()
    assert [p["image_url"] for p in detail["gallery"]] == [
        "http://testserver/gallery/seongsan-1.jpg",
        "http://testserver/gallery/seongsan-2.jpg",
    ]
    assert detail["gallery"][1]["image_credit"] == "한국관광공사 · 공공누리 제3유형 · TourAPI"
    # 목록에도 갤러리가 들어갑니다(목록에서 고른 명소로 창을 바로 엶). 대표 사진 주소는 웹 경로 그대로.
    first = client.get("/foreigner-spots").json()["items"][0]
    assert first["gallery"][0]["image_url"].startswith("http://testserver/gallery/")
    assert first["image_url"] == "/foreigner-spots/seongsan.jpg"
    # 원본 데이터는 바꾸지 않습니다(다음 요청에 주소가 두 번 붙지 않게).
    assert repo.foreigner_spots[0]["gallery"][0]["image_url"] == "/gallery/seongsan-1.jpg"


def test_public_api_url_is_used_for_gallery(client, monkeypatch):
    monkeypatch.setattr(settings, "public_api_url", "https://api.example.com")
    detail = client.get("/foreigner-spots/seongsan").json()
    assert detail["gallery"][0]["image_url"] == "https://api.example.com/gallery/seongsan-1.jpg"


def test_missing_gallery_becomes_empty_list(client, repo):
    # 011 을 실행하기 전 DB(갤러리 칸 없음)여도 빈 목록으로 내려가 화면이 깨지지 않습니다.
    for spot in repo.foreigner_spots:
        spot.pop("gallery")
    assert client.get("/foreigner-spots/seongsan").json()["gallery"] == []
    assert all(item["gallery"] == [] for item in client.get("/foreigner-spots").json()["items"])
