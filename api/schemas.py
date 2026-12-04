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
