"""외국인 여행자용 명소 주소. docs/api.md 의 GET /foreigner-spots 약속을 지키는지 확인합니다."""

FIELDS = {
    "id", "slug", "ko", "roman", "en", "zh", "ja", "zht", "area", "kind", "address", "lat", "lng", "map_query",
    "blurb_en", "blurb_zh", "blurb_ja", "blurb_zht", "tip_ko", "free", "indoor", "stay_minutes", "english_sign",
    "image_url", "image_credit", "image_source_url", "gallery",
}


def test_list_all(client):
    body = client.get("/foreigner-spots").json()
    assert body["total"] == 4
    assert [s["slug"] for s in body["items"]] == ["seongsan", "dongmun", "gwakji", "jeongbang"]
    assert set(body["items"][0]) == FIELDS


def test_filter_by_area(client):
    body = client.get("/foreigner-spots", params={"area": "서부"}).json()
    assert body["total"] == 1
    assert body["items"][0]["slug"] == "gwakji"


def test_filter_by_indoor(client):
    rainy = client.get("/foreigner-spots", params={"indoor": "true"}).json()
    assert [s["slug"] for s in rainy["items"]] == ["dongmun"]
    outdoor = client.get("/foreigner-spots", params={"indoor": "false"}).json()
    assert outdoor["total"] == 3


def test_unknown_area_is_rejected(client):
    assert client.get("/foreigner-spots", params={"area": "부산"}).status_code == 422


def test_detail_and_404(client):
    spot = client.get("/foreigner-spots/seongsan").json()
    assert spot["ko"] == "성산일출봉"
    assert spot["image_url"] == "/foreigner-spots/seongsan.jpg"
    missing = client.get("/foreigner-spots/nowhere")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_chinese_and_japanese_fields(client):
    """중국어(간체 · 번체) · 일본어 이름과 소개가 영어와 함께 내려옵니다(웹의 언어별 화면이 골라 씀)."""
    spot = client.get("/foreigner-spots/seongsan").json()
    assert spot["zh"] == "성산일출봉(中文)"
    assert spot["blurb_zh"].startswith("关于")
    assert spot["ja"] == "성산일출봉(日本語)"
    assert spot["blurb_ja"].endswith("について。")
    assert spot["zht"] == "성산일출봉(繁體)"
    assert spot["blurb_zht"].startswith("關於")


def test_chinese_fields_default_to_empty(client, repo):
    """아직 번역이 없는 줄(004 실행 전 데이터)도 빈 문자열로 내려가 화면이 깨지지 않습니다."""
    for spot in repo.foreigner_spots:
        for key in ("zh", "blurb_zh", "ja", "blurb_ja", "zht", "blurb_zht"):
            spot.pop(key)
    body = client.get("/foreigner-spots").json()
    for key in ("zh", "blurb_zh", "ja", "blurb_ja", "zht", "blurb_zht"):
        assert body["items"][0][key] == ""
