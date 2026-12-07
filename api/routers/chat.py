"""한국어 도우미 챗봇 주소(내 주제). 로그인이 필요하고, 이용 정지된 계정은 403 입니다(get_active_user).

받아 넘기고 돌려주기만 합니다. 무료 횟수 · 1분 한도 · 본인 키는 services/chat_usage.py,
AI 를 부르는 일은 services/chat.py, DB 는 repo.py 에 있습니다.
"""

from fastapi import APIRouter, Depends, Header

from auth import get_active_user
from repo import get_repo
from schemas import ChatReply, ChatRequest, ChatUsage, User
from services import chat_usage

router = APIRouter(tags=["한국어 도우미"])


@router.post("/chat", response_model=ChatReply)
def chat_reply(
    request: ChatRequest,
    user: User = Depends(get_active_user),
    repo=Depends(get_repo),
    x_gemini_key: str | None = Header(default=None),   # 본인 키(선택). 저장 · 기록하지 않음
):
    return chat_usage.ask(repo, user, request, chat_usage.clean_user_key(x_gemini_key))


@router.get("/chat/usage", response_model=ChatUsage)
def chat_usage_left(user: User = Depends(get_active_user), repo=Depends(get_repo)):
    return chat_usage.usage(repo, user)
