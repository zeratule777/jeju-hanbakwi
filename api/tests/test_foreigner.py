"""외국인 여행자용 명소 주소. docs/api.md 의 GET /foreigner-spots 약속을 지키는지 확인합니다."""

FIELDS = {
    "id", "slug", "ko", "roman", "en", "area", "kind", "address", "lat", "lng", "map_query",
    "blurb_en", "tip_ko", "free", "indoor", "stay_minutes", "english_sign",
    "image_url", "image_credit", "image_source_url",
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
