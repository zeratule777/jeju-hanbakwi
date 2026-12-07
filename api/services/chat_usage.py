"""챗봇 사용 한도(서버 키): 계정마다 하루 무료 횟수, 서버 전체 하루 횟수. 그 뒤는 본인 키. 어떤 키든 1분 횟수.

세 숫자는 환경변수(config.py 의 chat_*)라 배포 설정에서만 바꿉니다. 하루는 한국 시각 0시부터 셉니다.

AI 는 부를 때마다 돈이 들어서, 로그인한 사람만 · 정해진 횟수만 서버 키를 쓰게 합니다. (docs/api.md 의 POST /chat)
DB 는 repo.py 함수로만 다루고(chat_usage 표), 주소(routers/chat.py)는 이 파일의 함수를 부르기만 합니다.
"""

import re
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

from config import settings
from schemas import ChatRequest, User
from services import chat, consent

# 여행자가 있는 곳의 하루로 셉니다. 한국은 일광절약시간이 없어 늘 UTC+9(Windows 에 없는 시간대 자료가 필요 없음).
KST = timezone(timedelta(hours=9))

# 하루 한도에 닿았을 때(개인 · 서버 전체 둘 다). 어느 쪽이든 여행자가 할 일은 같아 같은 402 로 알립니다.
DAY_USED_UP = "오늘 쓸 수 있는 무료 질문이 끝났습니다. 내일 다시 채워지고, 본인 Gemini 키를 넣으면 바로 계속 물을 수 있습니다."

# Google AI Studio 키 모양(영문 · 숫자 · - · _ · .). 새 키는 "AQ." 처럼 점이 들어 있습니다(실측에서 찾음).
# 이상한 값은 Gemini 에 보내기 전에 막습니다.
_KEY_SHAPE = re.compile(r"[A-Za-z0-9_.\-]{20,200}")


def today_start(now: datetime | None = None) -> str:
    """한국 시각 오늘 0시를 UTC ISO 시각으로(chat_usage.created_at 과 견줌)."""
    local = (now or datetime.now(timezone.utc)).astimezone(KST)
    return local.replace(hour=0, minute=0, second=0, microsecond=0).astimezone(timezone.utc).isoformat()


def server_day_full(repo, since: str) -> bool:
    return repo.count_all_chat_usage("server", since) >= settings.chat_server_per_day


def usage(repo, user: User) -> dict:
    since = today_start()
    total = settings.chat_free_per_day
    used = repo.count_chat_usage(user.id, key_source="server", since=since)
    left = 0 if server_day_full(repo, since) else max(total - used, 0)
    return {"free_total": total, "free_used": used, "free_left": left}


def clean_user_key(raw: str | None) -> str | None:
    """본인 키 머리글을 다듬습니다. 비었으면 None, 모양이 이상하면 400."""
    key = (raw or "").strip()
    if not key:
        return None
    if not _KEY_SHAPE.fullmatch(key):
        raise HTTPException(status_code=400, detail="본인 키의 모양이 올바르지 않습니다. Google AI Studio 에서 받은 키를 넣어 주세요.")
    return key


def ask(repo, user: User, request: ChatRequest, user_key: str | None) -> dict:
    """한도를 확인하고 AI 에게 묻습니다. 서버 키로 묻다 실패하면 그 한 번은 세지 않습니다."""
    consent.require(repo, user)   # 질문이 Google 로 가므로 지금 버전 동의가 먼저(없으면 403)
    key_source = "user" if user_key else "server"
    if key_source == "server" and not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail=chat.NO_KEY)

    since = (datetime.now(timezone.utc) - timedelta(minutes=1)).isoformat()
    per_minute = settings.chat_per_minute
    if repo.count_chat_usage(user.id, since=since) >= per_minute:
        raise HTTPException(status_code=429, detail=f"1분에 {per_minute}번까지 물을 수 있습니다. 잠시 뒤에 다시 해 주세요.")
    if key_source == "server":
        day = today_start()
        if repo.count_chat_usage(user.id, key_source="server", since=day) >= settings.chat_free_per_day or server_day_full(repo, day):
            raise HTTPException(status_code=402, detail=DAY_USED_UP)

    # 먼저 한 줄 적어(자리 잡기) 동시에 여러 번 보내도 무료 횟수를 넘기기 어렵게 합니다.
    row_id = repo.add_chat_usage(user.id, key_source)
    try:
        reply = chat.answer(request.messages, request.lang, user_key or settings.gemini_api_key)
    except chat.ChatUnavailable as error:
        if key_source == "server":
            repo.delete_chat_usage(row_id, user.id)   # 답을 못 받았으니 무료 한 번을 돌려줌
        if key_source == "user" and error.bad_key:
            raise HTTPException(status_code=400, detail="본인 키를 Gemini 가 받지 않았습니다. 키를 다시 확인해 주세요.") from error
        raise HTTPException(status_code=502, detail=str(error)) from error
    return {"reply": reply, "key_source": key_source, "free_left": usage(repo, user)["free_left"]}
