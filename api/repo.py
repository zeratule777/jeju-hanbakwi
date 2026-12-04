"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(q, theme, area, category, indoor, offset, after_id, limit) → (목록, 조건에 맞는 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_foreigner_spots(area, indoor) → 목록 (id 순)
  get_foreigner_spot(slug) → 한 곳 또는 None
  count_chat_usage(user_id, key_source, since) → 이 사람의 챗봇 사용 줄 수
  add_chat_usage(user_id, key_source) → 새 줄의 id
  delete_chat_usage(row_id, user_id) → 없음
  get_consent(user_id, version) → 철회하지 않은 동의 한 줄 또는 None
  add_consent(user_id, version) → 새 줄
  withdraw_consents(user_id) → 없음
"""

import re
from datetime import datetime, timezone
from functools import lru_cache

from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def clean_search_word(q: str) -> str:
    """검색어에서 필터 문법에 쓰이는 기호를 지웁니다. (검색어로 필터를 조작하지 못하게)"""
    return re.sub(r"[^0-9A-Za-z가-힣ㄱ-ㅎ·\- ]", "", q).strip()[:30]


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, q=None, theme=None, area=None, category=None, indoor=None,
                   offset=0, after_id=None, limit=20):
        """조건에 맞는 관광지를 id 순서로 돌려줍니다. → (목록, 조건에 맞는 전체 개수)

        after_id(커서)를 주면 "그 번호 다음부터" limit 개, 없으면 앞의 offset 개를 건너뛴 limit 개입니다.
        웹은 쪽 번호로, 앱의 '더 보기'는 커서로 받습니다.
        전체 개수는 커서 없이 받을 때만 셉니다. 커서로 이어 받을 때는 None 입니다(앱은 첫 묶음의 값을 기억).
        """
        first = after_id is None
        query = self.db.table("spots").select("*", count="exact" if first else None)
        word = clean_search_word(q) if q else ""
        if word:
            # 이름 또는 한 줄 소개에 검색어가 들어 있는 것 (* 는 "아무 글자")
            query = query.or_(f"title.ilike.*{word}*,one_liner.ilike.*{word}*")
        if theme:
            query = query.contains("theme_tags", [theme])
        if area:
            query = query.eq("area", area)
        if category:
            query = query.eq("category", category)
        if indoor is not None:
            query = query.eq("indoor", indoor)
        if first:
            result = query.order("id").range(offset, offset + limit - 1).execute()
            return result.data, result.count or 0
        result = query.gt("id", after_id).order("id").limit(limit).execute()
        return result.data, None

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 외국인 여행자용 명소 (내 주제) ----------
    _FOREIGNER_COLUMNS = (
        "id,slug,ko,roman,en,zh,ja,zht,area,kind,address,lat,lng,map_query,blurb_en,blurb_zh,blurb_ja,blurb_zht,tip_ko,"
        "free,indoor,stay_minutes,english_sign,image_url,image_credit,image_source_url,gallery"
    )

    def list_foreigner_spots(self, area: str | None = None, indoor: bool | None = None):
        """권역 · 실내 여부로 거른 명소 목록. 둘 다 None 이면 전부. (20곳뿐이라 쪽을 나누지 않음)"""
        query = self.db.table("foreigner_spots").select(self._FOREIGNER_COLUMNS)
        if area is not None:
            query = query.eq("area", area)
        if indoor is not None:
            query = query.eq("indoor", indoor)
        return query.order("id").execute().data

    def get_foreigner_spot(self, slug: str):
        result = self.db.table("foreigner_spots").select(self._FOREIGNER_COLUMNS).eq("slug", slug).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 챗봇 사용 기록 (009_chat_usage.sql) ----------
    # 질문 · 답 · 키는 적지 않고 "누가 · 언제 · 어떤 키로"만. 항상 user_id 조건을 붙입니다.
    def count_chat_usage(self, user_id: str, key_source: str | None = None, since: str | None = None) -> int:
        """이 사람의 사용 줄 수. key_source 를 주면 그 키로 쓴 것만, since(ISO 시각)를 주면 그 뒤의 것만."""
        query = self.db.table("chat_usage").select("id", count="exact").eq("user_id", user_id)
        if key_source:
            query = query.eq("key_source", key_source)
        if since:
            query = query.gte("created_at", since)
        return query.limit(1).execute().count or 0

    def add_chat_usage(self, user_id: str, key_source: str) -> int:
        result = self.db.table("chat_usage").insert({"user_id": user_id, "key_source": key_source}).execute()
        return result.data[0]["id"]

    def delete_chat_usage(self, row_id: int, user_id: str) -> None:
        self.db.table("chat_usage").delete().eq("id", row_id).eq("user_id", user_id).execute()

    # ---------- 개인정보 동의 기록 (012_privacy_consents.sql) ----------
    # 항상 user_id 조건을 붙입니다(서버는 비밀 키로 접속해 RLS 를 건너뜀).
    def get_consent(self, user_id: str, version: str):
        """이 사람이 이 버전에 동의하고 아직 철회하지 않은 줄(가장 최근). 없으면 None."""
        result = (
            self.db.table("privacy_consents").select("version, agreed_at")
            .eq("user_id", user_id).eq("version", version).is_("withdrawn_at", "null")
            .order("agreed_at", desc=True).limit(1).execute()
        )
        return result.data[0] if result.data else None

    def add_consent(self, user_id: str, version: str) -> dict:
        result = self.db.table("privacy_consents").insert({"user_id": user_id, "version": version}).execute()
        row = result.data[0]
        return {"version": row["version"], "agreed_at": row["agreed_at"]}

    def withdraw_consents(self, user_id: str) -> None:
        """아직 유효한 동의를 모두 철회(지우지 않고 철회 시각만 적음)."""
        (
            self.db.table("privacy_consents").update({"withdrawn_at": datetime.now(timezone.utc).isoformat()})
            .eq("user_id", user_id).is_("withdrawn_at", "null").execute()
        )


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
