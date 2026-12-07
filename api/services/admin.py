"""관리자 일: 여행지 두 표(spots · foreigner_spots) 추가 · 고치기 · 숨김, 사용자 이용 정지. (docs/api.md 의 /admin)

주소(routers/admin.py)는 이 파일의 함수를 부르기만 하고, DB 는 repo.py 함수로만 다룹니다.
지우는 함수는 일부러 없습니다. 찜 · 일정 · 챗봇 기록이 가리키고 있어 지우면 깨지므로, 되돌릴 수 있는 숨김 · 정지를 씁니다.
"""

import uuid

from fastapi import HTTPException

from constants import AREAS, CATEGORIES, THEMES
from schemas import User
from services.paging import cut_page

# 외국인 명소 종류. 웹 · 앱의 아이콘과 거르기가 이 이름을 쓰므로 정해 둔 것만 받습니다.
FOREIGNER_KINDS = ["바다", "오름·산", "폭포", "숲", "시장", "역사", "문화", "걷기"]


def page_of(rows: list, size: int, cursor_key: str) -> dict:
    """size + 1 개 받은 것을 → { items, next_cursor }. (services/paging.py 의 '하나 더 받기')"""
    items, next_cursor = cut_page(rows, size, lambda row: row[cursor_key])
    return {"items": items, "next_cursor": next_cursor}


def check_choice(value, choices: list[str], name: str) -> None:
    """정해 둔 선택지 밖의 값이면 422. None 은 "보내지 않음"이라 통과합니다."""
    if value is not None and value not in choices:
        raise HTTPException(status_code=422, detail=f"{name}은(는) 정해 둔 목록에서만 고를 수 있습니다.")


def only_sent(body) -> dict:
    """보낸 칸만 꺼냅니다. 아무것도 없으면 400, null 로 보낸 칸이 있으면 422."""
    changes = body.model_dump(exclude_unset=True)
    if not changes:
        raise HTTPException(status_code=400, detail="고칠 내용이 없습니다.")
    if any(value is None for value in changes.values()):
        raise HTTPException(status_code=422, detail="빈 값(null)으로는 고칠 수 없습니다.")
    # 출처를 빈 글자로 보냈으면 "출처 없음"(null)으로 저장합니다. 화면은 null 이면 출처 줄을 그리지 않습니다.
    for key in ("image_credit", "image_source_url"):
        if changes.get(key) == "":
            changes[key] = None
    return changes


# ---------------------------------------------------------------- 탐색 관광지 (spots)

def check_spot_choices(category=None, area=None, theme_tags=None) -> None:
    check_choice(category, CATEGORIES, "분류")
    check_choice(area, AREAS, "지역")
    for tag in theme_tags or []:
        check_choice(tag, THEMES, "테마")


def list_spots(repo, q, hidden, cursor: int | None, size: int) -> dict:
    rows, _ = repo.list_spots(q=q, hidden=hidden, after_id=cursor, limit=size + 1)
    return page_of(rows, size, "id")


def add_spot(repo, body) -> dict:
    check_spot_choices(body.category, body.area, body.theme_tags)
    row = body.model_dump()
    # 관리자가 손으로 넣은 곳은 source 를 admin 으로 적어, 받아 온 데이터(sample · tourapi)와 구분합니다.
    row.update({"source": "admin", "source_id": uuid.uuid4().hex})
    return repo.add_spot(row)


def update_spot(repo, spot_id: int, body) -> dict:
    changes = only_sent(body)
    check_spot_choices(changes.get("category"), changes.get("area"), changes.get("theme_tags"))
    row = repo.update_spot(spot_id, changes)
    if row is None:
        raise HTTPException(status_code=404, detail="관광지를 찾을 수 없습니다.")
    return row


# ---------------------------------------------------------------- 외국인 명소 (foreigner_spots)

def check_foreigner_choices(area=None, kind=None) -> None:
    check_choice(area, AREAS, "권역")
    check_choice(kind, FOREIGNER_KINDS, "종류")


def list_foreigner_spots(repo, q, hidden, cursor: int | None, size: int) -> dict:
    rows = repo.admin_list_foreigner_spots(q=q, hidden=hidden, after_id=cursor, limit=size + 1)
    return page_of(rows, size, "id")


def add_foreigner_spot(repo, body) -> dict:
    check_foreigner_choices(body.area, body.kind)
    # slug 는 주소(/foreigner-spots/{slug})에 쓰여 겹치면 안 됩니다. 숨긴 곳과도 겹치지 않게 봅니다.
    if repo.get_foreigner_spot(body.slug, include_hidden=True) is not None:
        raise HTTPException(status_code=409, detail="같은 slug 의 명소가 이미 있습니다.")
    row = body.model_dump(exclude_none=True)   # 보내지 않은 선택 칸은 DB 기본값을 씁니다
    if not row.get("map_query"):
        row["map_query"] = body.ko              # 지도에서 찾을 이름이 없으면 한글 이름으로
    return repo.add_foreigner_spot(row)


def update_foreigner_spot(repo, spot_id: int, body) -> dict:
    changes = only_sent(body)
    check_foreigner_choices(changes.get("area"), changes.get("kind"))
    row = repo.update_foreigner_spot(spot_id, changes)
    if row is None:
        raise HTTPException(status_code=404, detail="명소를 찾을 수 없습니다.")
    return row


# ---------------------------------------------------------------- 사용자

def list_users(repo, q, cursor: int | None, size: int) -> dict:
    rows = repo.list_users(q=q, before_no=cursor, limit=size + 1)
    return page_of(rows, size, "no")   # 사용자 id(UUID)는 순서가 없어 가입 순서 번호로 이어 받음


def set_suspended(repo, admin: User, user_id: str, suspended: bool) -> dict:
    # 관리자가 자기 자신을 정지하면 풀어 줄 사람이 없을 수 있어 막습니다.
    if suspended and user_id == admin.id:
        raise HTTPException(status_code=400, detail="자기 자신은 정지할 수 없습니다.")
    row = repo.set_suspended(user_id, suspended)
    if row is None:
        raise HTTPException(status_code=404, detail="사용자를 찾을 수 없습니다.")
    return row
