"""관광지 사진 주소 완성하기.

샘플 사진은 우리 서버가 직접 내줍니다. (api/static/photos/S001.jpg → /photos/S001.jpg)
DB 에는 "/photos/S001.jpg" 처럼 짧은 주소만 두고, 응답할 때 이 서버의 주소를 앞에 붙입니다.
짧은 주소 그대로 주면 웹은 웹 자기 주소에서, 앱은 아무 데서도 사진을 찾지 못합니다.
"""

from pathlib import Path

from fastapi import Request

from config import settings

PHOTO_DIR = Path(__file__).parent.parent / "static" / "photos"
PHOTO_PREFIX = "/photos/"


def with_photo_address(spot: dict, request: Request) -> dict:
    """우리 서버 사진(/photos/…)이면 앞에 서버 주소를 붙인 새 사전을 돌려줍니다.

    배포한 서버는 PUBLIC_API_URL(https)을 붙입니다. 배포 환경에서는 요청 주소가 http 로 보일 수 있어서입니다.
    로컬에서는 요청이 들어온 주소를 붙여, 웹(localhost:8000) · 에뮬레이터(10.0.2.2:8000)가 각자 닿는 주소로 받습니다.
    바깥 사진(https://…), 웹이 내주는 사진(/foreigner-spots/…), 사진 없음(None)은 그대로 둡니다.
    """
    image_url = spot.get("image_url")
    if not image_url or not image_url.startswith(PHOTO_PREFIX):
        return spot
    base = settings.public_api_url or str(request.base_url).rstrip("/")
    return {**spot, "image_url": base + image_url}  # 원본은 건드리지 않고 복사본을 돌려줍니다


def with_photo_addresses(spots: list[dict], request: Request) -> list[dict]:
    return [with_photo_address(spot, request) for spot in spots]
