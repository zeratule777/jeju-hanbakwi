"""관리자만 쓰는 주소: 여행지 두 표의 목록 · 추가 · 수정 · 숨김, 사용자 목록 · 이용 정지.
목록은 커서 방식입니다(응답 items · next_cursor, docs/api.md).

모든 주소에 get_admin_user 를 붙입니다(아래 router 의 dependencies).
관리자인지는 서버가 정합니다 — 환경변수 ADMIN_EMAILS 에 적힌 이메일로 로그인한 사람만 통과합니다.
화면에서 관리자 메뉴를 숨기는 것은 편의일 뿐이고, 막는 일은 여기서 합니다.
받아 넘기고 돌려주기만 합니다. 일은 services/admin.py, DB 는 repo.py 에 있습니다.
"""

import uuid

from fastapi import APIRouter, Depends, Query, Request

from auth import get_admin_user
from repo import get_repo
from schemas import (
    AdminAiRequest, AdminAiResult, AdminForeignerSpot, AdminForeignerSpotPage, AdminSpot, AdminSpotPage, AdminUser, AdminUserPage,
    AdminUserPatch, ForeignerSpotCreate, ForeignerSpotPatch, SpotCreate, SpotPatch, User,
)
from services import admin, admin_ai
from services.photos import with_photo_address, with_photo_addresses

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(get_admin_user)])

Q = Query(default=None, max_length=50)
HIDDEN = Query(default=None, description="true = 숨긴 곳만, false = 보이는 곳만, 없으면 전부")
CURSOR = Query(default=None, ge=0, description="앞 응답의 next_cursor. 처음에는 비움")
SIZE = Query(default=20, ge=1, le=50)


# ---------------------------------------------------------------- 탐색 관광지

@router.get("/spots", response_model=AdminSpotPage)
def list_spots(request: Request, q: str | None = Q, hidden: bool | None = HIDDEN,
               cursor: int | None = CURSOR, size: int = SIZE, repo=Depends(get_repo)):
    result = admin.list_spots(repo, q, hidden, cursor, size)
    return {**result, "items": with_photo_addresses(result["items"], request)}


@router.post("/spots", response_model=AdminSpot, status_code=201)
def add_spot(body: SpotCreate, request: Request, repo=Depends(get_repo)):
    return with_photo_address(admin.add_spot(repo, body), request)


@router.patch("/spots/{spot_id}", response_model=AdminSpot)
def update_spot(spot_id: int, body: SpotPatch, request: Request, repo=Depends(get_repo)):
    return with_photo_address(admin.update_spot(repo, spot_id, body), request)


# ---------------------------------------------------------------- 외국인 명소

@router.get("/foreigner-spots", response_model=AdminForeignerSpotPage)
def list_foreigner_spots(q: str | None = Q, hidden: bool | None = HIDDEN,
                         cursor: int | None = CURSOR, size: int = SIZE, repo=Depends(get_repo)):
    return admin.list_foreigner_spots(repo, q, hidden, cursor, size)


@router.post("/foreigner-spots", response_model=AdminForeignerSpot, status_code=201)
def add_foreigner_spot(body: ForeignerSpotCreate, repo=Depends(get_repo)):
    return admin.add_foreigner_spot(repo, body)


@router.patch("/foreigner-spots/{spot_id}", response_model=AdminForeignerSpot)
def update_foreigner_spot(spot_id: int, body: ForeignerSpotPatch, repo=Depends(get_repo)):
    return admin.update_foreigner_spot(repo, spot_id, body)


# ---------------------------------------------------------------- 사용자

@router.get("/users", response_model=AdminUserPage)
def list_users(q: str | None = Query(default=None, max_length=50, description="이메일 일부"),
               cursor: int | None = CURSOR, size: int = SIZE, repo=Depends(get_repo)):
    return admin.list_users(repo, q, cursor, size)


@router.patch("/users/{user_id}", response_model=AdminUser)
def set_suspended(user_id: uuid.UUID, body: AdminUserPatch,
                  me: User = Depends(get_admin_user), repo=Depends(get_repo)):
    return admin.set_suspended(repo, me, str(user_id), body.suspended)


# ---------------------------------------------------------------- AI 도우미 (수정안만, 저장은 위 주소로)

@router.post("/ai/proposals", response_model=AdminAiResult)
def ai_proposals(body: AdminAiRequest, repo=Depends(get_repo)):
    return admin_ai.propose(repo, body.kind, body.instruction)
