"""챗봇 사용 한도: 계정마다 무료 3번(서버 키), 그 뒤는 본인 키. 어떤 키든 1분에 6번까지.

AI 는 부를 때마다 돈이 들어서, 로그인한 사람만 · 정해진 횟수만 서버 키를 쓰게 합니다. (docs/api.md 의 POST /chat)
DB 는 repo.py 함수로만 다루고(chat_usage 표), 주소(routers/chat.py)는 이 파일의 함수를 부르기만 합니다.
"""

import re
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

from config import settings
from schemas import ChatRequest, User
from services import chat, consent

FREE_TOTAL = 3          # 계정마다 처음 한 번만 주는 무료 횟수(다시 채워지지 않음)
PER_MINUTE = 6          # 어떤 키든 1분에 이만큼까지 — 마구 부르는 것을 막음

# Google AI Studio 키 모양(영문 · 숫자 · - · _ · .). 새 키는 "AQ." 처럼 점이 들어 있습니다(실측에서 찾음).
# 이상한 값은 Gemini 에 보내기 전에 막습니다.
_KEY_SHAPE = re.compile(r"[A-Za-z0-9_.\-]{20,200}")


def usage(repo, user: User) -> dict:
    used = repo.count_chat_usage(user.id, key_source="server")
    return {"free_total": FREE_TOTAL, "free_used": used, "free_left": max(FREE_TOTAL - used, 0)}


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
    if repo.count_chat_usage(user.id, since=since) >= PER_MINUTE:
        raise HTTPException(status_code=429, detail=f"1분에 {PER_MINUTE}번까지 물을 수 있습니다. 잠시 뒤에 다시 해 주세요.")
    if key_source == "server" and repo.count_chat_usage(user.id, key_source="server") >= FREE_TOTAL:
        raise HTTPException(status_code=402, detail=f"무료 {FREE_TOTAL}번을 모두 썼습니다. 본인 Gemini 키를 넣어 주세요.")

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
