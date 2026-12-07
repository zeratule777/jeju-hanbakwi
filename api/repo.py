"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(q, theme, area, category, indoor, offset, after_id, limit, hidden) → (목록, 조건에 맞는 전체 개수)
  get_spot(spot_id, include_hidden) → 한 곳 또는 None
  add_spot(row) → 만든 한 곳
  update_spot(spot_id, changes) → 고친 한 곳 또는 None
  list_foreigner_spots(area, indoor) → 목록 (id 순, 숨긴 곳 빼고)
  get_foreigner_spot(slug, include_hidden) → 한 곳 또는 None
  admin_list_foreigner_spots(q, hidden, after_id, limit) → 목록 (id 순, after_id 다음부터)
  add_foreigner_spot(row) → 만든 한 곳
  update_foreigner_spot(spot_id, changes) → 고친 한 곳 또는 None
  is_suspended(user_id) → 이용 정지인지
  list_users(q, before_no, limit) → 목록 (최근 가입 순, 가입 번호 before_no 앞부터)
  set_suspended(user_id, suspended) → 고친 한 명 또는 None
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


def clean_email_word(q: str) -> str:
    """이메일 검색어. 이메일에 쓰이는 @ . _ + 만 더 남깁니다. (or_ 문법이 아닌 ilike 한 칸에만 넣으므로 안전)"""
    return re.sub(r"[^0-9A-Za-z@._+\-]", "", q).strip()[:50]


def email_like(word: str) -> str:
    """이메일 일부 검색(ilike) 모양. LIKE 에서 _ 는 '아무 한 글자'라, 글자 그대로 찾도록 \\_ 로 바꿉니다.
    (안 바꾸면 ex_mple 로 example 이 찾아짐)"""
    return "*" + word.replace("_", "\\_") + "*"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, q=None, theme=None, area=None, category=None, indoor=None,
                   offset=0, after_id=None, limit=20, hidden: bool | None = False):
        """조건에 맞는 관광지를 id 순서로 돌려줍니다. → (목록, 조건에 맞는 전체 개수)

        after_id(커서)를 주면 "그 번호 다음부터" limit 개, 없으면 앞의 offset 개를 건너뛴 limit 개입니다.
        웹은 쪽 번호로, 앱의 '더 보기'는 커서로 받습니다.
        전체 개수는 커서 없이 받을 때만 셉니다. 커서로 이어 받을 때는 None 입니다(앱은 첫 묶음의 값을 기억).
        hidden: 기본 False(숨긴 곳 빼기 — 일반 화면). 관리자는 None(전부) 또는 True(숨긴 곳만)를 씁니다.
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
        if hidden is not None:
            query = query.eq("hidden", hidden)
        if first:
            result = query.order("id").range(offset, offset + limit - 1).execute()
            return result.data, result.count or 0
        result = query.gt("id", after_id).order("id").limit(limit).execute()
        return result.data, None

    def get_spot(self, spot_id: int, include_hidden: bool = False):
        query = self.db.table("spots").select("*").eq("id", spot_id)
        if not include_hidden:
            query = query.eq("hidden", False)
        result = query.limit(1).execute()
        return result.data[0] if result.data else None

    def add_spot(self, row: dict) -> dict:
        return self.db.table("spots").insert(row).execute().data[0]

    def update_spot(self, spot_id: int, changes: dict):
        """보낸 칸만 고칩니다. 없는 곳이면 None."""
        result = self.db.table("spots").update({**changes, "updated_at": now_iso()}).eq("id", spot_id).execute()
        return result.data[0] if result.data else None

    # ---------- 외국인 여행자용 명소 (내 주제) ----------
    _FOREIGNER_COLUMNS = (
        "id,slug,ko,roman,en,zh,ja,zht,area,kind,address,lat,lng,map_query,blurb_en,blurb_zh,blurb_ja,blurb_zht,tip_ko,"
        "free,indoor,stay_minutes,english_sign,image_url,image_credit,image_source_url,gallery"
    )
    # 관리자 목록은 갤러리 대신 숨김 여부를 받습니다.
    _ADMIN_FOREIGNER_COLUMNS = _FOREIGNER_COLUMNS.replace(",gallery", ",hidden")

    def list_foreigner_spots(self, area: str | None = None, indoor: bool | None = None):
        """권역 · 실내 여부로 거른 명소 목록. 둘 다 None 이면 전부. (20곳뿐이라 쪽을 나누지 않음)"""
        query = self.db.table("foreigner_spots").select(self._FOREIGNER_COLUMNS).eq("hidden", False)
        if area is not None:
            query = query.eq("area", area)
        if indoor is not None:
            query = query.eq("indoor", indoor)
        return query.order("id").execute().data

    def get_foreigner_spot(self, slug: str, include_hidden: bool = False):
        query = self.db.table("foreigner_spots").select(self._FOREIGNER_COLUMNS).eq("slug", slug)
        if not include_hidden:
            query = query.eq("hidden", False)
        result = query.limit(1).execute()
        return result.data[0] if result.data else None

    def admin_list_foreigner_spots(self, q=None, hidden: bool | None = None, after_id: int | None = None, limit=20):
        """관리자 목록: 숨긴 곳까지, 한글 · 영어 이름 · slug 로 찾기. id 순으로 after_id(커서) 다음부터 limit 개."""
        query = self.db.table("foreigner_spots").select(self._ADMIN_FOREIGNER_COLUMNS)
        word = clean_search_word(q) if q else ""
        if word:
            query = query.or_(f"ko.ilike.*{word}*,en.ilike.*{word}*,slug.ilike.*{word}*")
        if hidden is not None:
            query = query.eq("hidden", hidden)
        if after_id is not None:
            query = query.gt("id", after_id)
        return query.order("id").limit(limit).execute().data

    def add_foreigner_spot(self, row: dict) -> dict:
        result = self.db.table("foreigner_spots").insert(row).execute()
        return self._admin_foreigner_row(result.data[0]["id"])

    def update_foreigner_spot(self, spot_id: int, changes: dict):
        result = self.db.table("foreigner_spots").update({**changes, "updated_at": now_iso()}).eq("id", spot_id).execute()
        return self._admin_foreigner_row(spot_id) if result.data else None

    def _admin_foreigner_row(self, spot_id: int) -> dict:
        """쓰고 난 뒤 관리자 목록과 같은 칸으로 다시 읽습니다(insert · update 는 모든 칸을 돌려주므로)."""
        result = self.db.table("foreigner_spots").select(self._ADMIN_FOREIGNER_COLUMNS).eq("id", spot_id).execute()
        return result.data[0]

    # ---------- 사용자 (013_admin.sql) ----------
    def is_suspended(self, user_id: str) -> bool:
        """profiles 에 줄이 없으면(가입 직후 등) 정지가 아닌 것으로 봅니다."""
        result = self.db.table("profiles").select("suspended").eq("id", user_id).limit(1).execute()
        return bool(result.data and result.data[0]["suspended"])

    def list_users(self, q=None, before_no: int | None = None, limit=20):
        """최근 가입한 순. q 는 이메일 일부. 커서는 가입 순서 번호(no) — before_no 보다 작은 것부터 limit 개."""
        query = self.db.table("admin_users").select("no,id,email,suspended,created_at,chat_count")
        word = clean_email_word(q) if q else ""
        if word:
            query = query.ilike("email", email_like(word))
        if before_no is not None:
            query = query.lt("no", before_no)
        return query.order("no", desc=True).limit(limit).execute().data

    def set_suspended(self, user_id: str, suspended: bool):
        result = self.db.table("profiles").update({"suspended": suspended}).eq("id", user_id).execute()
        if not result.data:
            return None
        row = self.db.table("admin_users").select("id,email,suspended,created_at,chat_count").eq("id", user_id).execute()
        return row.data[0]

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

    def count_all_chat_usage(self, key_source: str, since: str) -> int:
        """모든 사람의 사용 줄 수(since 뒤, 그 키로). 서버 전체 하루 한도를 보려고 개수만 셉니다 — 누가 썼는지는 돌려주지 않음."""
        query = (
            self.db.table("chat_usage").select("id", count="exact")
            .eq("key_source", key_source).gte("created_at", since)
        )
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
