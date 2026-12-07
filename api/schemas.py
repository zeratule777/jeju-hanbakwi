"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int | None  # 커서로 이어 받을 때는 None
    page: int
    size: int
    next_cursor: int | None  # 뒤에 더 있으면 이번 묶음의 마지막 id, 끝이면 None


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


class GalleryPhoto(BaseModel):
    """자세히 보기 창 갤러리의 사진 한 장. 사진마다 출처(공공누리 유형)가 달라 함께 내려 줍니다."""

    image_url: str                        # 서버 주소까지 붙은 완전한 주소
    image_credit: str = ""
    image_source_url: str | None = None


class ForeignerSpot(BaseModel):
    """외국인 여행자용 명소 (내 주제). 이름을 한글 · 소리 · 영어 세 가지로 갖습니다."""

    id: int
    slug: str
    ko: str
    roman: str
    en: str
    zh: str = ""                          # 중국어(간체) 이름
    ja: str = ""                          # 일본어 이름
    zht: str = ""                         # 중국어(번체) 이름 — 대만 · 홍콩
    area: str
    kind: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    map_query: str = ""
    blurb_en: str = ""
    blurb_zh: str = ""                    # 중국어(간체) 한 줄 소개
    blurb_ja: str = ""                    # 일본어 한 줄 소개
    blurb_zht: str = ""                   # 중국어(번체) 한 줄 소개
    tip_ko: str = ""
    free: bool = False
    indoor: bool = False
    stay_minutes: int = 60
    english_sign: bool = False
    image_url: str | None = None          # 웹(web/public) 기준 사진 경로
    image_credit: str | None = None
    image_source_url: str | None = None
    gallery: list[GalleryPhoto] = []      # 대표 사진 다음으로 넘겨 볼 사진(곳마다 2~5장)


class ForeignerSpotList(BaseModel):
    items: list[ForeignerSpot]
    total: int


# ── 한국어 도우미 챗봇 (/chat) ──

ChatLang = Literal["en", "zh", "zht", "ja", "ko"]


# 사람이 적는 질문은 짧게, 도우미의 지난 답은 길어도 되게(답이 500자를 넘는 일이 흔함) 따로 묶습니다.
USER_TEXT_MAX = 500
ASSISTANT_TEXT_MAX = 4000


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: str = Field(min_length=1, max_length=ASSISTANT_TEXT_MAX)

    @model_validator(mode="after")
    def user_text_is_short(self):
        if self.role == "user" and len(self.text) > USER_TEXT_MAX:
            raise ValueError(f"질문은 {USER_TEXT_MAX}자까지입니다.")
        return self


class ChatRequest(BaseModel):
    lang: ChatLang = "en"
    # 지난 말이 너무 길면 AI 비용이 커지므로 최근 12개까지만 받습니다. (화면이 잘라서 보냅니다)
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)

    @model_validator(mode="after")
    def last_is_user(self):
        if self.messages[-1].role != "user":
            raise ValueError("마지막 말은 user 여야 합니다.")
        return self


class ChatReply(BaseModel):
    reply: str
    key_source: Literal["server", "user"]   # 이번 답에 쓴 키
    free_left: int                          # 남은 무료 횟수(서버 키)


class ChatUsage(BaseModel):
    free_total: int
    free_used: int
    free_left: int


class ConsentRequest(BaseModel):
    version: str = Field(min_length=1, max_length=40)   # 화면이 보여 준 동의서 버전


class ConsentStatus(BaseModel):
    version: str                 # 서버의 지금 동의서 버전
    agreed: bool                 # 그 버전에 동의했고 철회하지 않았는지
    agreed_at: str | None = None


class User(BaseModel):
    """로그인한 사람. id 는 Supabase 가 확인해 준 값만 씁니다(화면이 보낸 값은 믿지 않음)."""
    id: str
    email: str | None = None


class Me(User):
    """GET /me 응답. 화면이 관리자 메뉴와 이용 정지 안내를 보여 줄지 정하는 데 씁니다."""
    is_admin: bool = False
    suspended: bool = False


# ── 관리자 (/admin) ──
# 지우는 주소는 없습니다. 여행지는 hidden(숨김), 사용자는 suspended(이용 정지)로 대신합니다.

class AdminSpot(Spot):
    hidden: bool = False
    source: str = ""


class AdminSpotPage(BaseModel):
    items: list[AdminSpot]
    next_cursor: int | None = None   # 뒤에 더 있으면 다음 cursor, 끝이면 None


# 사진 주소: 바깥 사진(https://...) 이거나 이 서버의 사진 폴더 안 파일(/photos/S001.jpg)만 받습니다.
# 이름 칸에 점(.)을 못 쓰게 해서 /photos/../ 처럼 폴더 밖으로 나가는 주소를 막습니다.
SPOT_PHOTO_URL = r"^(https://\S+|/photos/[\w-]+\.(jpg|jpeg|png|webp))$"
# 외국인 명소 사진은 웹(web/public/foreigner-spots) 경로입니다.
FOREIGNER_PHOTO_URL = r"^(https://\S+|/foreigner-spots/[\w-]+\.(jpg|jpeg|png|webp))$"
LAT = {"ge": 32.5, "le": 34.5}     # 제주 근처만
LNG = {"ge": 125.5, "le": 127.5}


class SpotCreate(BaseModel):
    """POST /admin/spots. 분류 · 지역 · 테마가 정해 둔 선택지인지는 services/admin.py 가 봅니다."""
    title: str = Field(min_length=1, max_length=60)
    category: str
    area: str
    address: str = Field(default="", max_length=120)
    one_liner: str = Field(default="", max_length=120)
    overview: str = Field(default="", max_length=2000)
    theme_tags: list[str] = Field(default=[], max_length=5)
    indoor: bool = False
    lat: float | None = Field(default=None, **LAT)
    lng: float | None = Field(default=None, **LNG)
    image_url: str | None = Field(default=None, max_length=300, pattern=SPOT_PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^https://\S+$")


class SpotPatch(BaseModel):
    """PATCH /admin/spots/{id}. 보낸 칸만 고칩니다. 숨김(hidden)도 여기로 바꿉니다."""
    title: str | None = Field(default=None, min_length=1, max_length=60)
    category: str | None = None
    area: str | None = None
    address: str | None = Field(default=None, max_length=120)
    one_liner: str | None = Field(default=None, max_length=120)
    overview: str | None = Field(default=None, max_length=2000)
    theme_tags: list[str] | None = Field(default=None, max_length=5)
    indoor: bool | None = None
    lat: float | None = Field(default=None, **LAT)
    lng: float | None = Field(default=None, **LNG)
    image_url: str | None = Field(default=None, max_length=300, pattern=SPOT_PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^(https://\S+)?$")
    hidden: bool | None = None


class AdminForeignerSpot(BaseModel):
    """관리자 목록의 외국인 명소 한 곳. ForeignerSpot 에서 gallery 를 빼고 hidden 을 더했습니다."""
    id: int
    slug: str
    ko: str
    roman: str
    en: str
    zh: str = ""
    ja: str = ""
    zht: str = ""
    area: str
    kind: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    map_query: str = ""
    blurb_en: str = ""
    blurb_zh: str = ""
    blurb_ja: str = ""
    blurb_zht: str = ""
    tip_ko: str = ""
    free: bool = False
    indoor: bool = False
    stay_minutes: int = 60
    english_sign: bool = False
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    hidden: bool = False


class AdminForeignerSpotPage(BaseModel):
    items: list[AdminForeignerSpot]
    next_cursor: int | None = None   # 뒤에 더 있으면 다음 cursor, 끝이면 None


class ForeignerSpotFields(BaseModel):
    """외국인 명소에서 관리자가 고칠 수 있는 칸. 추가(필수 칸이 더 있음)와 수정이 함께 씁니다."""
    ko: str | None = Field(default=None, min_length=1, max_length=40)
    roman: str | None = Field(default=None, min_length=1, max_length=60)
    en: str | None = Field(default=None, min_length=1, max_length=80)
    zh: str | None = Field(default=None, max_length=40)
    ja: str | None = Field(default=None, max_length=40)
    zht: str | None = Field(default=None, max_length=40)
    area: str | None = None
    kind: str | None = None
    address: str | None = Field(default=None, max_length=120)
    lat: float | None = Field(default=None, **LAT)
    lng: float | None = Field(default=None, **LNG)
    map_query: str | None = Field(default=None, max_length=80)
    blurb_en: str | None = Field(default=None, max_length=300)
    blurb_zh: str | None = Field(default=None, max_length=300)
    blurb_ja: str | None = Field(default=None, max_length=300)
    blurb_zht: str | None = Field(default=None, max_length=300)
    tip_ko: str | None = Field(default=None, max_length=300)
    free: bool | None = None
    indoor: bool | None = None
    stay_minutes: int | None = Field(default=None, ge=10, le=600)
    english_sign: bool | None = None
    image_url: str | None = Field(default=None, max_length=300, pattern=FOREIGNER_PHOTO_URL)
    image_credit: str | None = Field(default=None, max_length=200)
    image_source_url: str | None = Field(default=None, max_length=300, pattern=r"^(https://\S+)?$")


class ForeignerSpotCreate(ForeignerSpotFields):
    """POST /admin/foreigner-spots. slug 와 이름 세 가지 · 권역 · 종류는 꼭 있어야 합니다."""
    slug: str = Field(pattern=r"^[a-z0-9][a-z0-9-]{1,39}$")
    ko: str = Field(min_length=1, max_length=40)
    roman: str = Field(min_length=1, max_length=60)
    en: str = Field(min_length=1, max_length=80)
    area: str
    kind: str


class ForeignerSpotPatch(ForeignerSpotFields):
    """PATCH /admin/foreigner-spots/{id}. 보낸 칸만 고칩니다. slug 는 주소에 쓰여 바꾸지 않습니다."""
    hidden: bool | None = None


class AdminUser(BaseModel):
    id: str
    email: str | None = None
    suspended: bool
    created_at: str
    chat_count: int = 0


class AdminUserPage(BaseModel):
    items: list[AdminUser]
    next_cursor: int | None = None   # 뒤에 더 있으면 다음 cursor, 끝이면 None


class AdminUserPatch(BaseModel):
    suspended: bool


class AdminAiRequest(BaseModel):
    """POST /admin/ai/proposals. 어느 표를 두고, 무엇을 해 달라는지(글)."""
    kind: Literal["spots", "foreigner-spots"]
    instruction: str = Field(min_length=1, max_length=500)


class AdminAiProposal(BaseModel):
    """수정안 하나. 화면은 add 면 POST, 나머지는 PATCH /admin/{kind}/{target} 에 fields 를 보냅니다."""
    op: Literal["add", "update", "hide", "restore"]
    target: int | None = None
    name: str
    fields: dict
    before: dict | None = None
    reason: str = ""


class AdminAiResult(BaseModel):
    summary: str = ""
    proposals: list[AdminAiProposal]
    dropped: list[str] = []   # 규칙에 맞지 않아 뺀 안의 까닭
