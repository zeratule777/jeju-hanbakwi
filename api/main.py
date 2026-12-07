"""서버의 시작점. 앱을 만들고, 주소 묶음(라우터)을 끼웁니다.

실행:  uvicorn main:app --reload        (api 폴더에서)
확인:  http://localhost:8000/docs       (주소를 직접 눌러 볼 수 있는 화면)

구조 (자세한 설명은 docs/architecture.md)
  routers/   주소 — 요청을 받아 넘기고 결과를 돌려주기만 합니다
  repo.py    DB — 다른 파일은 DB 를 직접 만지지 않고 여기 함수만 부릅니다
  deps.py    주소들이 함께 쓰는 "주입할 것"
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import settings
from routers import admin, chat, consent, foreigner, me, spots, system
from services.photos import GALLERY_DIR, PHOTO_DIR

app = FastAPI(title="제주 한 바퀴 API", version="1.1.0")

# 다른 주소의 화면(웹·앱)이 이 서버를 부를 수 있게 허락합니다.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    # 개발 중에는 localhost 의 어떤 포트든 허용 (Flutter 웹은 실행할 때마다 포트가 바뀝니다)
    # Vercel 이 배포마다 새로 만드는 미리보기 주소(jeju-hanbakwi-<배포번호>-zeratule777-3547.vercel.app)도 허용합니다.
    # 배포번호 자리에 '-' 를 받지 않아, 이 프로젝트 · 이 팀의 배포 주소 모양만 맞습니다.
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?"
    r"|https://jeju-hanbakwi-[a-z0-9]+-zeratule777-3547\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)

# 주소 묶음을 끼웁니다. 새 주소 묶음을 만들면 여기에 한 줄 더합니다.
app.include_router(system.router)   # /health
app.include_router(spots.router)    # /meta, /spots
app.include_router(foreigner.router)  # /foreigner-spots (내 주제)
app.include_router(chat.router)     # /chat 한국어 도우미 챗봇 (내 주제)
app.include_router(consent.router)  # /me/consent 개인정보 동의 (챗봇 앞)
app.include_router(me.router)       # /me 내 정보 (관리자인지 · 정지됐는지)
app.include_router(admin.router)    # /admin 관리자: 여행지 숨김 · 사용자 정지

# 관광지 샘플 사진은 우리 서버가 직접 내줍니다. (api/static/photos/S001.jpg → /photos/S001.jpg)
# 수업 중 바깥 사이트가 막혀도 사진이 나오게 하려는 것입니다. 출처는 docs/photo-credits.md
app.mount("/photos", StaticFiles(directory=PHOTO_DIR), name="photos")
# 외국인 명소 갤러리 사진(TourAPI 한국관광공사 사진을 받은 그대로)도 같은 방식으로 내줍니다. (→ /gallery/seongsan-1.jpg)
app.mount("/gallery", StaticFiles(directory=GALLERY_DIR), name="gallery")
