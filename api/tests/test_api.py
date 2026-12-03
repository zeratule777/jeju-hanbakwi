"""주소별 동작. docs/api.md 의 약속을 지키는지 확인합니다."""


def test_health_and_meta(client):
    assert client.get("/health").json() == {"status": "ok"}
    meta = client.get("/meta").json()
    assert "바다" in meta["themes"]
    assert meta["areas"] == ["제주시", "서귀포시", "동부", "서부"]
    assert "쇼핑" in meta["categories"]


# ---------------------------------------------------------------- 관광지

def test_spots_default_page(client):
    body = client.get("/spots").json()
    assert body["page"] == 1 and body["size"] == 20
    assert len(body["items"]) == 12
    assert body["total"] == 12
    first = body["items"][0]
    assert set(first) == {"id", "title", "category", "area", "address", "lat", "lng", "image_url", "image_credit", "image_source_url", "overview", "one_liner", "theme_tags", "indoor"}


def test_spots_paging(client):
    last = client.get("/spots", params={"page": 3, "size": 5}).json()
    assert [s["id"] for s in last["items"]] == [11, 12]
    assert last["total"] == 12
    assert client.get("/spots", params={"page": 4, "size": 5}).json()["items"] == []


def test_spots_page_also_tells_next_cursor(client):
    # 웹이 쓰는 쪽 번호에도 next_cursor 가 함께 옵니다. 마지막 쪽이면 null.
    first = client.get("/spots", params={"page": 1, "size": 5}).json()
    assert [s["id"] for s in first["items"]] == [1, 2, 3, 4, 5] and first["next_cursor"] == 5
    assert client.get("/spots", params={"page": 3, "size": 5}).json()["next_cursor"] is None
    assert client.get("/spots").json()["next_cursor"] is None  # 12곳이 한 번에 다 옴


def test_spots_cursor_paging(client):
    # 앱의 '더 보기': next_cursor 를 돌려보내면 그 다음부터 받고, 끝이면 next_cursor 가 null 입니다.
    seen, cursor = [], None
    for _ in range(5):
        params = {"size": 5} if cursor is None else {"size": 5, "cursor": cursor}
        body = client.get("/spots", params=params).json()
        seen += [s["id"] for s in body["items"]]
        cursor = body["next_cursor"]
        if cursor is None:
            break
    assert seen == list(range(1, 13))  # 빠지거나 겹치는 것 없이
    later = client.get("/spots", params={"size": 5, "cursor": 5}).json()
    assert later["total"] is None  # 이어 받을 때는 세지 않음(앱은 첫 값을 기억)


def test_spots_filters(client):
    ids = lambda **p: [s["id"] for s in client.get("/spots", params=p).json()["items"]]
    assert ids(theme="박물관") == [5, 7]
    assert ids(area="서부") == [3, 5, 9, 10]
    assert ids(category="문화시설") == [5, 6, 7]
    assert ids(indoor="true") == [2, 5, 6, 7]
    assert ids(q="폭포") == [4]
    assert ids(theme="바다", area="동부") == [1]
    assert client.get("/spots", params={"theme": "박물관"}).json()["total"] == 2
    # 거르기와 커서를 함께: 조건에 맞는 것 중 커서 다음부터
    assert ids(theme="아이와", cursor=3) == [6, 7]


def test_spots_bad_query_is_rejected(client):
    assert client.get("/spots", params={"size": 0}).status_code == 422
    assert client.get("/spots", params={"size": 51}).status_code == 422
    assert client.get("/spots", params={"page": 0}).status_code == 422
    assert client.get("/spots", params={"cursor": -1}).status_code == 422


def test_spot_detail_and_404(client):
    assert client.get("/spots/1").json()["title"] == "성산일출봉"
    missing = client.get("/spots/9999")
    assert missing.status_code == 404
    assert "detail" in missing.json()
