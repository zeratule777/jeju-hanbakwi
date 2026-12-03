"""한국어 도우미 챗봇 주소(내 주제). 받아 넘기고 돌려주기만 하고, AI 를 부르는 일은 services/chat.py 에 있습니다."""

from fastapi import APIRouter, HTTPException

from config import settings
from schemas import ChatReply, ChatRequest
from services import chat

router = APIRouter(tags=["한국어 도우미"])


@router.post("/chat", response_model=ChatReply)
def chat_reply(request: ChatRequest):
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail=chat.NO_KEY)
    try:
        return {"reply": chat.answer(request.messages, request.lang)}
    except chat.ChatUnavailable as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
