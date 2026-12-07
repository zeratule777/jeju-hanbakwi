"""로그인 확인. (main 브랜치의 auth.py 에서 이 서버에 필요한 부분만 가져옴)

화면(웹·앱)이 구글 로그인으로 받은 토큰을 `Authorization: Bearer <토큰>` 으로 보내면,
서버가 Supabase 에 "이 토큰 주인이 누구냐"고 물어 사용자를 확인합니다.
화면이 보낸 사용자 ID 를 그대로 믿지 않는 것이 핵심입니다.
"""

import httpx
from fastapi import Depends, Header, HTTPException

from config import settings
from repo import get_repo
from schemas import User

# 연결은 한 번만 만들어 계속 씁니다. (부를 때마다 새로 만들면 매번 0.2초쯤 더 걸립니다)
_http = httpx.Client(timeout=5)


def verify_token(token: str) -> User | None:
    """Supabase 에 토큰을 확인받습니다. 틀리거나 만료됐으면 None."""
    if not settings.supabase_url or not token:
        return None
    try:
        response = _http.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"apikey": settings.supabase_service_role_key, "Authorization": f"Bearer {token}"},
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    data = response.json()
    if not data.get("id"):
        return None
    return User(id=data["id"], email=data.get("email"))


def get_current_user(authorization: str | None = Header(default=None)) -> User:
    """로그인이 필요한 주소에 붙이는 문지기. 통과 못 하면 401."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    user = verify_token(authorization[7:].strip())
    if user is None:
        raise HTTPException(status_code=401, detail="로그인 정보가 올바르지 않거나 만료되었습니다.")
    return user


def is_admin(user: User) -> bool:
    """서버 환경변수 ADMIN_EMAILS 에 적힌 이메일인가. 이메일은 Supabase 가 확인해 준 값만 씁니다."""
    return bool(user.email) and user.email.lower() in settings.admin_emails


def get_active_user(user: User = Depends(get_current_user), repo=Depends(get_repo)) -> User:
    """로그인했고 이용 정지가 아닌 사람. 챗봇처럼 로그인이 필요한 일에 붙입니다. 정지면 423.

    403 이 아니라 423(잠김)인 까닭: /chat 의 403 은 "개인정보 동의 없음"이라 화면이 동의 창을 띄웁니다.
    정지를 403 으로 주면 동의한 사람에게도 동의 창이 뜨므로, 번호를 나눠 화면이 '이용 정지' 안내를 고르게 합니다.
    """
    if repo.is_suspended(user.id):
        raise HTTPException(status_code=423, detail="이용이 정지된 계정입니다. 관리자에게 문의해 주세요.")
    return user


def get_admin_user(user: User = Depends(get_current_user)) -> User:
    """관리자 주소에 붙이는 문지기. 로그인은 했지만 관리자가 아니면 403."""
    if not is_admin(user):
        raise HTTPException(status_code=403, detail="관리자만 쓸 수 있습니다.")
    return user
