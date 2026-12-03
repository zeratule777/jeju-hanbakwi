"""한국어 도우미 챗봇. 외국인 여행자가 묻는 한국어 — 특히 장소 · 음식 이름 같은 고유명사 — 를 풀어 알려 줍니다.

글자 그대로 옮기면("몸국" → "body soup") 오히려 헷갈리므로, AI 에게 읽는 법 · 글자의 뜻 · 실제로 무엇인지 ·
쓸 만한 한국어 한마디까지 알려 주라고 정해 둡니다. 새 패키지 없이 이미 쓰는 httpx 로 Gemini REST 주소를 부릅니다.

나누어 둔 까닭: 요청 만들기(build_payload) · 답 꺼내기(read_reply)는 순수 함수라 AI 없이 테스트하고,
실제로 부르는 일(call_gemini)만 바깥과 닿습니다. 테스트에서는 call_gemini 를 가짜로 바꿔 끼웁니다.
"""

import httpx

from config import settings
from schemas import ChatMessage

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

# AI 를 기다리는 최대 시간(초). 정한 모델은 짧게 기다리고, 붐비면 가벼운 모델을 조금 더 기다립니다.
# 둘을 합쳐도(30초) 배포 서버의 응답 시간 제한보다 짧아야 화면이 오류라도 받습니다.
TIMEOUT_S = 10
FALLBACK_TIMEOUT_S = 20

# 정한 모델이 붐비면(503 · 429) 또는 시간이 지나면 이 가벼운 모델로 한 번 더 묻습니다.
# 실측(2026-12-03): 큰 모델들이 "high demand" 503 을 자주 내는 동안에도 lite 모델은 1~2초에 답했습니다.
FALLBACK_MODEL = "gemini-3.5-flash-lite"

# 답할 언어. 화면의 lang 값을 AI 가 알아듣는 이름으로 바꿉니다.
LANG_NAMES = {
    "en": "English",
    "zh": "Simplified Chinese (简体中文)",
    "zht": "Traditional Chinese (繁體中文, Taiwan usage)",
    "ja": "Japanese",
    "ko": "Korean",
}

# AI 의 역할과 규칙. 이 서비스의 뜻(고유명사를 기계적으로 옮기지 않고 풀어 주기)이 담긴 곳입니다.
SYSTEM_PROMPT = """You are "Jeju Hanbakwi Korean Helper", a friendly guide for foreign travelers in Jeju Island, Korea.
Your purpose: help travelers understand Korean words they meet on signs, menus and maps — especially proper nouns
such as place names and local food names — instead of giving a mechanical literal translation.

When the traveler asks about a Korean place or food name, answer in this order:
1. The Korean word exactly as written in Hangul (Korean script, never converted to Chinese characters)
   and how to say it (Revised Romanization).
2. What each part of the word means (e.g. 성산 "castle mountain" + 일출봉 "sunrise peak"),
   and say clearly when a literal translation would be misleading.
3. What it actually is: for food — main ingredients, taste, how it is eaten, anything a visitor should know
   (spicy, raw, pork, seafood); for a place — what it is, where in Jeju, what to see or do.
4. One short, useful Korean sentence the traveler can show to staff or a taxi driver — written fully in Korean
   Hangul (no foreign words or Chinese characters mixed in) — followed by its pronunciation and meaning.

Rules:
- Reply in {lang_name}. Keep Korean words in Hangul next to your explanation.
- Be accurate. If you are not sure, say so. Do not invent prices, opening hours or phone numbers; suggest checking on site.
- Keep it short: about 150 words. Plain text only — no tables, no bold or headings. Line breaks and "- " lists are fine.
- Do not introduce yourself or greet at length; go straight to the answer.
- Follow-up questions and practical travel questions about Jeju (how long it takes, how to get there,
  whether it is spicy, what to order, when to go) are in scope: answer them directly and briefly.
  Use the 4-step format above only when the traveler asks about a new Korean word or name.
- Only when a request is clearly unrelated to Korea, the Korean language or travel (for example writing code
  or homework), do not do it: say in one sentence that you help with Korean words for travel in Jeju,
  and give an example question. Never add that sentence to an in-scope answer.
"""

# 사람에게 보여 줄 오류 까닭(화면은 detail 을 그대로 쓰지 않고 자기 언어 문구를 보여 줍니다).
NO_KEY = "AI 키가 없어 챗봇을 쓸 수 없습니다. api/.env 의 GEMINI_API_KEY 를 확인해 주세요."


class ChatUnavailable(Exception):
    """AI 를 부르지 못했거나 쓸 만한 답을 받지 못함. 주소는 502 로 바꿔 돌려줍니다.

    busy=True 는 붐빔 · 시간 초과처럼 다른 모델로 다시 물어볼 만한 경우입니다. (키가 틀린 401 등은 다시 묻지 않음)
    bad_key=True 는 Gemini 가 키를 받지 않은 경우(400 · 401 · 403) — 사용자가 넣은 본인 키가 틀렸을 때 알려 주려고.
    """

    def __init__(self, message: str, busy: bool = False, bad_key: bool = False):
        super().__init__(message)
        self.busy = busy
        self.bad_key = bad_key


def build_payload(messages: list[ChatMessage], lang: str) -> dict:
    """Gemini 에 보낼 요청 본문. 우리 화면의 assistant 는 Gemini 의 model 입니다."""
    return {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT.format(lang_name=LANG_NAMES[lang])}]},
        "contents": [
            {"role": "model" if m.role == "assistant" else "user", "parts": [{"text": m.text}]} for m in messages
        ],
        # 짧은 설명이면 되므로 답 길이를 묶어 비용을 줄이고, 사실을 말하는 일이라 들쭉날쭉하지 않게 온도를 낮춥니다.
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048},
    }


def read_reply(data: dict) -> str:
    """Gemini 응답에서 답 글만 꺼냅니다. 생각 과정(thought) 조각은 뺍니다. 답이 없으면 ChatUnavailable."""
    candidates = data.get("candidates") or []
    if not candidates:
        reason = (data.get("promptFeedback") or {}).get("blockReason", "답 없음")
        raise ChatUnavailable(f"AI 가 답을 주지 않았습니다({reason}).")
    parts = (candidates[0].get("content") or {}).get("parts") or []
    text = "".join(p.get("text", "") for p in parts if not p.get("thought")).strip()
    if not text:
        raise ChatUnavailable(f"AI 답이 비어 있습니다({candidates[0].get('finishReason', '?')}).")
    return text


def call_gemini(payload: dict, model: str, api_key: str, timeout: float = TIMEOUT_S) -> dict:
    """Gemini 를 실제로 부릅니다. 키는 주소가 아니라 머리글(x-goog-api-key)에 넣어 서버 기록에 남지 않게 합니다.

    api_key 는 서버 키이거나 사용자가 보낸 본인 키입니다. 어느 쪽이든 저장하거나 기록에 적지 않습니다.
    """
    try:
        response = httpx.post(
            GEMINI_URL.format(model=model),
            headers={"x-goog-api-key": api_key},
            json=payload,
            timeout=timeout,
        )
    except httpx.HTTPError as error:
        raise ChatUnavailable(f"AI 에 닿지 못했습니다({type(error).__name__}).", busy=True) from error
    if response.status_code != 200:
        # 응답 본문에는 요청 내용이 되풀이될 수 있어 상태 번호만 알립니다.
        busy = response.status_code == 429 or response.status_code >= 500
        bad_key = response.status_code in (400, 401, 403)
        raise ChatUnavailable(f"AI 응답 {response.status_code}", busy=busy, bad_key=bad_key)
    return response.json()


def answer(messages: list[ChatMessage], lang: str, api_key: str) -> str:
    """지난 말을 받아 도우미의 답 한 개를 돌려줍니다. 정한 모델이 붐비면 가벼운 모델로 한 번 더 묻습니다."""
    payload = build_payload(messages, lang)
    try:
        return read_reply(call_gemini(payload, settings.gemini_model, api_key))
    except ChatUnavailable as error:
        if not error.busy or settings.gemini_model == FALLBACK_MODEL:
            raise
    return read_reply(call_gemini(payload, FALLBACK_MODEL, api_key, FALLBACK_TIMEOUT_S))
