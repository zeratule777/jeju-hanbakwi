"""개인정보 동의 주소(/me/consent). 로그인이 필요합니다.

받아 넘기고 돌려주기만 합니다. 버전 확인은 services/consent.py, DB 는 repo.py 에 있습니다.
사용자는 로그인 토큰으로 확인한 user.id 만 씁니다(본문의 사용자 ID 는 받지 않음).
이용 정지된 계정도 동의 · 철회는 됩니다. 막는 곳은 챗봇(/chat)이고, 동의까지 막으면 화면이 "저장 실패"만 보여 정지인 줄 모르기 때문입니다.
"""

from fastapi import APIRouter, Depends, Response

from auth import get_current_user
from repo import get_repo
from schemas import ConsentRequest, ConsentStatus, User
from services import consent

router = APIRouter(tags=["개인정보 동의"])


@router.get("/me/consent", response_model=ConsentStatus)
def consent_status(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return consent.status(repo, user)


@router.post("/me/consent", response_model=ConsentStatus, status_code=201)
def consent_agree(request: ConsentRequest, user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return consent.agree(repo, user, request.version)


@router.delete("/me/consent", status_code=204)
def consent_withdraw(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    consent.withdraw(repo, user)
    return Response(status_code=204)
