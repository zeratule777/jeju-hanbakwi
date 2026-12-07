"""내 정보 주소(GET /me). 로그인이 필요합니다.

화면은 이 값으로 관리자 메뉴와 이용 정지 안내를 보일지 정합니다. 막는 일은 각 주소의 문지기가 합니다.
"""

from fastapi import APIRouter, Depends

from auth import get_current_user, is_admin
from repo import get_repo
from schemas import Me, User

router = APIRouter(tags=["내 정보"])


@router.get("/me", response_model=Me)
def me(user: User = Depends(get_current_user), repo=Depends(get_repo)):
    return {"id": user.id, "email": user.email, "is_admin": is_admin(user), "suspended": repo.is_suspended(user.id)}
