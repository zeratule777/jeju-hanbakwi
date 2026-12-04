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
# 외국인 명소 자세히 보기 창의 갤러리 사진 (api/static/gallery/seongsan-1.jpg → /gallery/seongsan-1.jpg)
GALLERY_DIR = Path(__file__).parent.parent / "static" / "gallery"
GALLERY_PREFIX = "/gallery/"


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


def with_gallery_addresses(spot: dict, request: Request) -> dict:
    """외국인 명소의 갤러리 사진(/gallery/…)마다 서버 주소를 붙인 새 사전을 돌려줍니다.

    대표 사진(image_url)은 웹이 내주는 사진이라 그대로 두고, 갤러리만 우리 서버 사진이라 주소를 붙입니다.
    갤러리 칸이 없던 데이터(011 실행 전)는 빈 목록으로 내려 화면이 깨지지 않게 합니다.
    """
    base = settings.public_api_url or str(request.base_url).rstrip("/")
    gallery = [
        {**photo, "image_url": base + photo["image_url"]} if photo.get("image_url", "").startswith(GALLERY_PREFIX) else photo
        for photo in spot.get("gallery") or []
    ]
    return {**spot, "gallery": gallery}  # 원본은 건드리지 않고 복사본을 돌려줍니다
