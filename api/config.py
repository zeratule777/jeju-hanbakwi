"""환경변수(.env)를 한 곳에서 읽습니다.

비밀 값은 코드에 적지 않고 api/.env 파일에 둡니다. (.env 는 git 에 올라가지 않습니다)
처음에는 .env.example 을 .env 로 복사해서 값을 채우세요.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 어디서 실행하든 api/.env 를 읽도록 이 파일 위치를 기준으로 찾습니다.
load_dotenv(Path(__file__).parent / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


def _env_int(name: str, default: int) -> int:
    """숫자 환경변수. 비었거나 숫자가 아니거나 1보다 작으면 기본값(잘못 넣어 챗봇이 멈추지 않게)."""
    try:
        value = int(_env(name))
    except ValueError:
        return default
    return value if value >= 1 else default


class Settings:
    # Supabase (DB)
    supabase_url = _env("SUPABASE_URL").rstrip("/")
    supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    # 이 서버를 불러도 되는 화면 주소들(쉼표로 구분). 배포한 웹·앱 주소를 여기에 추가합니다.
    allowed_origins = [o.strip() for o in _env("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]

    # 배포한 이 서버의 주소(https). 사진 주소 앞에 붙입니다. 비우면 요청이 들어온 주소를 씁니다(로컬).
    public_api_url = _env("PUBLIC_API_URL").rstrip("/")

    # AI(Gemini) — 한국어 도우미 챗봇(/chat)에 씁니다. 키는 Google AI Studio 에서 받습니다. 비우면 챗봇이 503 을 돌려줍니다.
    gemini_api_key = _env("GEMINI_API_KEY")
    gemini_model = _env("GEMINI_MODEL") or "gemini-3.8-flash"

    # 챗봇 사용 한도(서버 키). 배포 설정에서만 바꾸면 되게 환경변수로 뺐습니다. (docs/api.md 의 POST /chat)
    chat_free_per_day = _env_int("CHAT_FREE_PER_DAY", 30)      # 계정마다 하루(한국 시각) 무료 횟수
    chat_per_minute = _env_int("CHAT_PER_MINUTE", 5)           # 어떤 키든 계정마다 1분에 이만큼 — 스크립트를 막음
    chat_server_per_day = _env_int("CHAT_SERVER_PER_DAY", 500) # 서버 키 전체 하루 횟수 — 비용 · Gemini 한도 안전장치

    # 관리자 이메일(쉼표로 구분). 이 이메일로 구글 로그인한 사람만 /admin 주소를 쓸 수 있습니다.
    # 관리자 표를 DB 에 따로 두지 않은 까닭: 관리자는 몇 명뿐이고, 서버 설정에서만 바꿀 수 있어야 안전합니다.
    admin_emails = [e.strip().lower() for e in _env("ADMIN_EMAILS").split(",") if e.strip()]


settings = Settings()
