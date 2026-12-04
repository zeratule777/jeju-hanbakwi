"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


def make_foreigner_spot(spot_id: int, slug: str, ko: str, area: str, indoor: bool) -> dict:
    """필드는 schemas.ForeignerSpot 과 같습니다."""
    return {
        "id": spot_id,
        "slug": slug,
        "ko": ko,
        "roman": slug.title(),
        "en": f"{slug.title()} (en)",
        "zh": f"{ko}(中文)",
        "ja": f"{ko}(日本語)",
        "zht": f"{ko}(繁體)",
        "area": area,
        "kind": "바다",
        "address": f"제주특별자치도 {ko}",
        "lat": 33.4,
        "lng": 126.5,
        "map_query": ko,
        "blurb_en": f"About {slug}.",
        "blurb_zh": f"关于{ko}。",
        "blurb_ja": f"{ko}について。",
        "blurb_zht": f"關於{ko}。",
        "tip_ko": f"{ko} 한마디입니다.",
        "free": False,
        "indoor": indoor,
        "stay_minutes": 60,
        "english_sign": True,
        "image_url": f"/foreigner-spots/{slug}.jpg",
        "image_credit": "홍길동 · CC0",
        "image_source_url": None,
        # DB 처럼 짧은 주소로 둡니다. 서버가 응답할 때 서버 주소를 붙입니다.
        "gallery": [
            {"image_url": f"/gallery/{slug}-1.jpg", "image_credit": "한국관광공사 · 공공누리 제1유형 · TourAPI", "image_source_url": "https://tong.visitkorea.or.kr/a.jpg"},
            {"image_url": f"/gallery/{slug}-2.jpg", "image_credit": "한국관광공사 · 공공누리 제3유형 · TourAPI", "image_source_url": "https://tong.visitkorea.or.kr/b.jpg"},
        ],
    }


# 외국인 여행자용 명소 4건 (권역마다 하나, 실내는 하나)
FOREIGNER_SPOTS = [
    make_foreigner_spot(1, "seongsan", "성산일출봉", "동부", False),
    make_foreigner_spot(2, "dongmun", "동문재래시장", "제주시", True),
    make_foreigner_spot(3, "gwakji", "곽지해수욕장", "서부", False),
    make_foreigner_spot(4, "jeongbang", "정방폭포", "서귀포시", False),
]


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.foreigner_spots = [dict(spot) for spot in FOREIGNER_SPOTS]
        self.chat_usage = []   # 챗봇 사용 기록: {"id", "user_id", "key_source", "created_at"(ISO)}
        self.consents = []     # 개인정보 동의 기록: {"user_id", "version", "agreed_at", "withdrawn_at"}

    def list_spots(self, q=None, theme=None, area=None, category=None, indoor=None,
                   offset=0, after_id=None, limit=20):
        word = (q or "").strip()
        found = [
            s for s in self.spots
            if (not word or word in s["title"] or word in s["one_liner"])
            and (not theme or theme in s["theme_tags"])
            and (not area or s["area"] == area)
            and (not category or s["category"] == category)
            and (indoor is None or s["indoor"] == indoor)
        ]
        if after_id is not None:
            return [s for s in found if s["id"] > after_id][:limit], None
        return found[offset : offset + limit], len(found)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    def list_foreigner_spots(self, area=None, indoor=None):
        return [
            s for s in self.foreigner_spots
            if (area is None or s["area"] == area) and (indoor is None or s["indoor"] == indoor)
        ]

    def get_foreigner_spot(self, slug):
        return next((s for s in self.foreigner_spots if s["slug"] == slug), None)

    # ---------- 챗봇 사용 기록 (진짜 repo 와 같은 모양) ----------
    def count_chat_usage(self, user_id, key_source=None, since=None):
        return sum(
            1 for row in self.chat_usage
            if row["user_id"] == user_id
            and (key_source is None or row["key_source"] == key_source)
            and (since is None or row["created_at"] >= since)
        )

    def add_chat_usage(self, user_id, key_source):
        from datetime import datetime, timezone

        row_id = len(self.chat_usage) + 1
        self.chat_usage.append({"id": row_id, "user_id": user_id, "key_source": key_source,
                                "created_at": datetime.now(timezone.utc).isoformat()})
        return row_id

    def delete_chat_usage(self, row_id, user_id):
        self.chat_usage = [r for r in self.chat_usage if not (r["id"] == row_id and r["user_id"] == user_id)]

    def get_consent(self, user_id, version):
        rows = [r for r in self.consents if r["user_id"] == user_id and r["version"] == version and r["withdrawn_at"] is None]
        return {"version": rows[-1]["version"], "agreed_at": rows[-1]["agreed_at"]} if rows else None

    def add_consent(self, user_id, version):
        row = {"user_id": user_id, "version": version, "agreed_at": f"2026-12-04T00:00:{len(self.consents):02d}+00:00", "withdrawn_at": None}
        self.consents.append(row)
        return {"version": version, "agreed_at": row["agreed_at"]}

    def withdraw_consents(self, user_id):
        for row in self.consents:
            if row["user_id"] == user_id and row["withdrawn_at"] is None:
                row["withdrawn_at"] = "2026-12-04T01:00:00+00:00"
