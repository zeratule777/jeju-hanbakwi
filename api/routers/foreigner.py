"""외국인 여행자용 명소 주소(내 주제): 목록(권역 · 실내로 거르기), 한 곳. 누구나 볼 수 있습니다.

/spots 와 같은 모양으로 만들었습니다. 받아 넘기고 돌려주기만 하고, DB 질의는 repo.py 에 있습니다.
"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request

from repo import get_repo
from schemas import ForeignerSpot, ForeignerSpotList
from services.photos import with_gallery_addresses

router = APIRouter(prefix="/foreigner-spots", tags=["외국인 여행자 명소"])

# constants.AREAS 와 같은 네 권역. Literal 로 적어 두면 다른 값은 FastAPI 가 422 로 막아 줍니다.
Area = Literal["제주시", "서귀포시", "동부", "서부"]


@router.get("", response_model=ForeignerSpotList)
def list_foreigner_spots(
    request: Request,
    area: Area | None = Query(default=None),
    indoor: bool | None = Query(default=None),
    repo=Depends(get_repo),
):
    # 갤러리 사진은 목록에도 넣습니다. 웹 · 앱이 목록에서 고른 명소로 자세히 보기 창을 바로 열기 때문입니다.
    items = [with_gallery_addresses(spot, request) for spot in repo.list_foreigner_spots(area=area, indoor=indoor)]
    return {"items": items, "total": len(items)}


@router.get("/{slug}", response_model=ForeignerSpot)
def get_foreigner_spot(slug: str, request: Request, repo=Depends(get_repo)):
    spot = repo.get_foreigner_spot(slug)
    if spot is None:
        raise HTTPException(status_code=404, detail="명소를 찾을 수 없습니다.")
    return with_gallery_addresses(spot, request)
