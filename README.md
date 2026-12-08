# 몬딱 제주 — 외국인 여행자 안내

> **한 줄 소개** — 한글도 길도 모르는 외국인 여행자가 휴대폰 하나로 제주를 다니게 돕는 웹 · 앱 (영어 · 중국어 간체 · 번체 · 일본어)

**바로 가기** — [웹 열어 보기](https://jeju-hanbakwi-bay.vercel.app) · [소개 영상](portfolio/jeju_intro.mp4) · [포트폴리오 PDF](portfolio/jeju_portfolio.pdf)

**목차** — [화면](#화면) · [배포 주소](#배포-주소) · [제출물](#제출물--영상--포트폴리오--배포-주소) · [주요 기능](#주요-기능-내-주제) · [쓴 기술](#쓴-기술) · [내가 한 일](#내가-한-일) · [막힌 것과 해결](#막힌-것과-해결) · [문서](#문서) · [처음 실행하기](#처음-실행하기) · [검사](#검사)

한글을 모르는 외국인 여행자가 제주에서 겪는 두 가지 불편, **언어 장벽**과 **낯선 지리**를 줄이는 여행 안내 서비스.
수업 샘플 「제주 한 바퀴」([강사 저장소](https://github.com/lsy3709/jeju-hanbakwi))를 바탕으로, 웹과 앱이 **같은 서버** 를 쓰는 구조 위에 내 주제를 더했습니다.

- 안내 언어: 영어 · 중국어 간체(중국 본토) · 중국어 번체(대만 · 홍콩) · 일본어, 그리고 한국어 견본 화면
- 어느 언어 화면에서나 **기사님 · 식당 직원에게 보여 줄 한글 이름**이 함께 나옵니다.

```
[web  Next.js] ─┐                     ┌─ Supabase (PostgreSQL · 구글 로그인)
                ├─→ [api  FastAPI] ───┤
[app  Flutter] ─┘                     └─ Gemini (한국어 도우미 챗봇)

웹의 문구 · 음식 데이터 → app/assets/foreigner/foreigner.json (앱이 같은 내용을 씀)
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js 16, Tailwind) |
| `app/` | 앱 화면 (Flutter — 안드로이드 · 웹) |
| `api/` | 서버 (FastAPI) · 테스트 |
| `supabase/` | DB 테이블 정의 (SQL) |
| `docs/` | 문서 (아래 "문서" 표) |
| `dev/` | (강사용) Docker 로 띄우는 로컬 DB |
| `tools/` | 제출물 만들기 — 소개 영상(`make_video.py`) · QR 코드(`make_qr.py`) · 포트폴리오 PPT(`deck/`) |

## 화면

| 여권 모양 홈 — 언어 고르기 | 영어 여행자 화면 | 보여 주기 카드 — 기사님께 내밀기 |
|---|---|---|
| <img src="docs/images/web_home.jpg" alt="혼저옵서예! 여권 모양 홈과 언어별 입국 도장" width="280"> | <img src="docs/images/web_en.jpg" alt="영어 화면 첫 화면 — 성산일출봉 배너" width="280"> | <img src="docs/images/web_en_card.jpg" alt="제주국제공항 한국어 카드와 지도" width="280"> |

## 배포 주소

| 무엇 | 주소 |
|---|---|
| 웹 (언어 고르기 홈) | <https://jeju-hanbakwi-bay.vercel.app> |
| 영어 · 간체 · 번체 · 일본어 화면 | `/foreigner/en` · `/foreigner/zh` · `/foreigner/zht` · `/foreigner/ja` |
| 서버 (주소 직접 눌러 보기) | <https://jeju-hanbakwi-api-xi.vercel.app/docs> |

앱은 배포 서버를 부르도록 빌드해 안드로이드 에뮬레이터에서 확인했습니다(아래 "처음 실행하기" 4번).

## 제출물 — 영상 · 포트폴리오 · 배포 주소

최종 프로젝트에서 내는 묶음입니다. 파일은 [portfolio/](portfolio/README.md) 폴더에 있습니다.

| 번호 | 무엇 | 어디 |
|---|---|---|
| 1 | 기능 구현 · 소개 영상 (2분 55초, 최종 화면 · 음성 해설 · 자막) | [portfolio/jeju_intro.mp4](portfolio/jeju_intro.mp4) |
| 2 | 포트폴리오 (PDF 50쪽) | [portfolio/jeju_portfolio.pdf](portfolio/jeju_portfolio.pdf) |
| 3 | Vercel 배포 주소와 QR 코드 | 웹 <https://jeju-hanbakwi-bay.vercel.app> · 서버 <https://jeju-hanbakwi-api-xi.vercel.app/docs> · [QR 그림](portfolio/qr_web.png) |
| 4 | 포트폴리오 pptx (50장) | [portfolio/jeju_portfolio.pptx](portfolio/jeju_portfolio.pptx) |
| 5 | 발표용 PPT (8장, 3분 발표) · 대본 | [portfolio/jeju_presentation.pptx](portfolio/jeju_presentation.pptx) · [대본 · 시연 순서 · 예상 질문](portfolio/presentation.md) |
| 6 | GitHub 코드 | <https://github.com/zeratule777/jeju-hanbakwi/tree/my-jeju> |

<img src="portfolio/qr_web.png" alt="웹으로 가는 QR 코드" width="240">

영상과 QR 은 스크립트로 다시 만들 수 있습니다(저장소 맨 위 폴더에서, ffmpeg 가 있어야 함).

```powershell
pip install playwright edge-tts pillow segno
python -m playwright install chromium
python tools/make_video.py
python tools/make_qr.py
```

관리자 장면까지 넣으려면 `$env:VIDEO_PROFILE` 에 관리자 계정으로 로그인해 둔 크롬 프로필 폴더를 주고 실행합니다(쓰는 법은 `make_video.py` 맨 위). 영상은 `tmp_video/jeju_intro.mp4`(git 에 안 올림)에 생기니 `portfolio/` 로 옮깁니다. QR 은 바로 `portfolio/qr_web.png` 에 생깁니다. 해설 문구와 장면 순서는 `tools/make_video.py` 위쪽의 `SCENES` 에서 고칩니다.

포트폴리오 PPT 는 `tools/deck/build.js`(pptxgenjs)로 만듭니다. 화면 캡처는 `tools/deck/img/` 에 있고, 영상은 `portfolio/jeju_intro.mp4` 를 그대로 넣습니다.

```powershell
cd tools/deck; npm install; node build.js
```

`portfolio/jeju_portfolio.pptx` 가 바로 바뀝니다. 발표용 8장 짧은 판은 같은 폴더에서 `node build_short.js` → `portfolio/jeju_presentation.pptx`. PDF 는 영상 대신 첫 장면 그림만 넣은 사본(`$env:NOVIDEO=1; node build.js <다른 경로>.pptx`)을 LibreOffice 로 PDF 로 바꿔 `portfolio/jeju_portfolio.pdf` 에 둡니다.

## 주요 기능 (내 주제)

| 기능 | 하는 일 |
|---|---|
| 언어 고르기 홈 | 2025년 제주 외국인 관광객 비율(중국 · 대만 · 일본 순)에 맞춰 네 언어 카드. 고르면 그 언어 화면으로 |
| 보여 주기 카드 | 택시 · 버스에서 휴대폰을 내밀기만 하면 되는 큰 글씨 한국어 카드 + 목적지 지도, 소리 내어 읽기 |
| 낮 · 밤 즐길 거리 | 시간 순서로 둘러보는 활동, 누르면 Google 지도에서 그곳 |
| 네 권역 명소 20곳 | 한라산을 가운데 둔 제주 그림(제주시 · 서귀포 · 동부 · 서부)에서 권역을 고르면 그 권역 명소. 자세히 보기에서 사진 갤러리 · 요금 · 머무는 시간 |
| 이 나라 여행자에게 인기 | 언어(나라)마다 다른 추천 체험 · 음식 |
| 제주 향토 음식 14가지 | 언제 먹나(아침 · 한 끼 · 나눠 먹기 · 간식) 네 줄, 쉬운 것부터 도전 단계, 매움 · 날것 · 돼지고기 · 해산물 빼고 보기, 소리 나는 대로 적은 이름 · 언어별 재료 · 사진 갤러리 |
| 한국어 도우미 챗봇 | 장소 · 음식 이름을 물으면 뜻 · 실제로 무엇인지 · 보여 줄 한국어 한 문장으로 답함. 구글 로그인 후 계정마다 하루 무료 30번, 그 뒤는 본인 Gemini 키 |
| 여행 기분 나는 화면 효과 | 새 탭으로 열 때마다 여권 표지가 넘어가며 입국 도장이 차례로 찍힘(동작 줄이기 설정이면 건너뜀) · 구역 머리마다 입국 도장 · 낮/밤을 바꾸면 하늘이 1.2초에 걸쳐 바뀌고 밤엔 별 · 초승달 · 권역을 고르면 도장과 압정 핀이 떨어짐 · 명소 사진을 누르면 엽서처럼 뒤집혀 소개 · 우표 · 소인 · 구역 사이 물결 경계선 |
| 불편 · 아이디어 보드 | 외국인 여행자가 겪는 불편과 개선 아이디어를 갈래별 카드로 (한국어 화면) |

앱(Flutter)에도 같은 화면을 만들었습니다. 문구와 음식 데이터는 웹의 원본에서 JSON 으로 내보내 앱이 그대로 씁니다(`web/src/lib/appData.ts`).

## 쓴 기술

| 어디 | 기술 |
|---|---|
| 웹 | Next.js 16 · TypeScript · Tailwind · Vitest |
| 앱 | Flutter (안드로이드 · 웹) |
| 서버 | FastAPI (Python) · pytest |
| DB · 로그인 | Supabase (PostgreSQL · 구글 로그인) |
| AI | Google Gemini — 한국어 도우미 챗봇, 관리자 AI 도우미 |
| 배포 | Vercel (웹 · 서버) |

## 내가 한 일

수업 샘플(관광지 목록 · 일정 짜기 · 즐겨찾기)을 바탕으로, 아래를 직접 정하고 만들었습니다. 코드는 AI 코딩 도구(Claude Code)와 함께 썼고, **무엇을 만들지 · 지킬 규칙 · 확인 기준은 내가 정하고, 결과는 직접 실행해 확인**했습니다.

- **주제와 대상 정하기** — 제주 외국인 관광객 비율(중국 · 대만 · 일본 순)을 보고 안내 언어 네 가지와 순서를 정함
- **화면 기획** — 여권 모양 홈, 보여 주기 카드, 낮 · 밤, 네 권역 명소, 향토 음식, 챗봇의 화면 구성과 문구
- **같은 서버를 쓰는 웹 · 앱** — 화면은 서버만 부르고, DB · AI 는 서버가 다루도록 층을 나눔([지키는 규칙](#지키는-규칙))
- **관리자 모드** — 여행지 추가 · 고치기 · 숨기기, 사용자 이용 정지, AI 도우미가 낸 수정안을 사람이 [적용] · [버리기]
- **안전장치** — 챗봇 하루 무료 30번 · 서버 전체 하루 한도, 개인정보 처리방침 · 동의, 비밀 키는 서버에만
- **확인 기록** — 기능마다 테스트 → 로컬 실행 → 배포 화면 확인을 거쳐 [체크리스트](docs/CHECKLIST.md)에 ✅ · ⏳ 로 남김

## 막힌 것과 해결

| 막힌 것 | 원인 | 해결 |
|---|---|---|
| 이미 동의한 사람에게 챗봇의 '개인정보 동의' 창이 또 뜸 | 이용 정지된 계정도 "동의 없음"과 같은 403 을 받아, 화면이 둘을 구분하지 못함 | 이용 정지는 423(잠김)으로 나누고 API 명세부터 고침. 웹 · 앱은 423 이면 '이용 정지' 안내를 띄움 |
| 챗봇에 이어 물으면 422 오류 | 지난 대화를 함께 보낼 때 도우미의 긴 답도 질문처럼 500자로 막음 | 질문은 500자, 도우미의 지난 답은 4000자까지 받도록 나누고 테스트 2건 추가 |
| 일본어 · 중국어 문장이 폰 화면 밖으로 나감 | 한국어용 '단어 단위 줄바꿈'이 띄어쓰기 없는 일본어 문장을 한 덩어리로 만듦 | 일본어 · 중국어 화면에서만 그 설정을 풀고, 기사님께 보여 줄 한글 이름은 그대로 둠. 폭 375px 다섯 화면에서 넘침 0 확인 |
| 웹과 앱의 문구 · 음식 정보가 서로 달라짐 | 같은 내용을 두 곳에 따로 적음 | 웹의 원본에서 JSON 을 만들어 앱이 그대로 읽게 함(`web/src/lib/appData.ts`) |

## 문서

| 문서 | 내용 |
|---|---|
| [구조와 설계](docs/architecture.md) | 층 나누기, 쓰인 설계 패턴, 자료가 흐르는 길, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱이 함께 쓰는 약속) — `/foreigner-spots`, `/chat` 이 내 주제 |
| [화면·디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급에 올리는 순서 |
| [운영과 수정](docs/operations.md) | 올린 뒤 살펴보기, 데이터 바꾸기, "이걸 바꾸려면 어디를", 사고 대응 |
| [일차별 브랜치](docs/steps.md) | 수업의 `step-1` ~ `step-7` 쓰는 방법 |
| [체크리스트](docs/CHECKLIST.md) | 기능마다 무엇을 확인했고(✅) 무엇이 남았는지(⏳) |
| [향토 음식 원어민 검토 목록](docs/review-foods.md) | 외국어 음식 이름 · 재료 · 안내 문장 중 원어민 확인이 필요한 것 |
| [코드 분석 기록](docs/code-analysis-2026-11-20.md) | 고친 것, 보류·기각한 것과 이유 |
| [사진 출처](docs/photo-credits.md) | 명소 · 음식 · 배너 사진의 저작자와 라이선스 |

## 브랜치

| 브랜치 | 내용 |
|---|---|
| `my-jeju` | 내 주제(외국인 여행자 안내)를 만든 브랜치 — 이 README |
| `main` · `step-1` ~ `step-7` | 수업 샘플(강사 저장소)의 완성본과 일차별 상태 |

## 지키는 규칙

1. 화면(web, app)은 DB·AI·외부 API 를 직접 부르지 않고 **반드시 서버(api)를 거칩니다.** 챗봇의 Gemini 도 서버만 부릅니다.
2. **로그인만 예외**입니다. 화면이 Supabase 로 구글 로그인을 하고, 받은 토큰을 서버에 보내 확인받습니다.
3. **비밀 키는 `api/.env` 에만** 둡니다. `.env` · `.env.local` · `env.json` 은 git 에 올라가지 않습니다.
   - 챗봇에 넣는 **본인 Gemini 키**는 그 사람의 기기에만 두고, 물을 때만 서버로 보냅니다. 서버는 저장하지도 로그에 남기지도 않습니다.
4. 서버가 꺼져 있어도 화면이 죽지 않습니다. 명소는 화면에 넣어 둔 같은 내용의 샘플을 보여 줍니다.
5. 사진은 공개 라이선스(위키미디어 공용, 한국관광공사 공공누리)만 쓰고, 사진마다 저작자 · 라이선스 · 원본 링크를 화면에 보여 줍니다.

## 처음 실행하기

준비물: Node.js 22 이상 · Python 3.12 이상 · Flutter 3.35 이상 · Supabase 프로젝트
폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1. DB 만들기

Supabase 대시보드 > SQL Editor 에 [`supabase/migrations/`](supabase/migrations) 의 SQL 파일을 **번호 순서대로** 붙여 넣고 실행합니다.

### 2. 서버 (api)

```bash
cd api
python -m venv .venv
.venv\Scripts\activate            # macOS·Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # 그다음 .env 를 열어 값을 채웁니다
uvicorn main:app --reload
```

- `.env` 에 채우는 것: `SUPABASE_URL` · `SUPABASE_SERVICE_ROLE_KEY` · `ALLOWED_ORIGINS` · `GEMINI_API_KEY`(비우면 챗봇만 쉼) 등 — 이름과 설명은 `api/.env.example`.
- `http://localhost:8000/docs` 에서 주소를 직접 눌러 볼 수 있습니다. 테스트는 `pytest`.

### 3. 웹 (web)

```bash
cd web
npm install
npm run dev
```

`web/.env.local` 에 `NEXT_PUBLIC_API_URL`(서버 주소) · `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_ANON_KEY`(공개 키)를 넣습니다. 비밀 키는 넣지 않습니다.
`http://localhost:3000` → 언어를 고르면 `/foreigner/<언어>` 화면.

### 4. 앱 (app)

```bash
cd app
flutter pub get
copy env.example.json env.json    # API_URL · SUPABASE_URL · SUPABASE_ANON_KEY

# 크롬으로 (가장 빠름)
flutter run -d chrome --dart-define-from-file=env.json

# 에뮬레이터로 (에뮬레이터를 먼저 켜 둠)
flutter run --dart-define-from-file=env.json
```

- `API_URL` 이 `http://10.0.2.2:8000` 이면 에뮬레이터는 내 PC 의 서버를 부릅니다. 배포 서버로 보려면 배포 서버 주소를 넣습니다.
- 웹의 문구 · 음식 데이터를 고쳤으면 앱용 JSON 을 다시 만듭니다: `web` 에서 `UPDATE_APP_DATA=1 npx vitest run src/lib/appData.test.ts`

## 검사

| 어디 | 명령 |
|---|---|
| 서버 | `pytest` |
| 웹 | `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build` |
| 앱 | `flutter analyze` · `flutter test` |

VS Code 에서는 `Ctrl+Shift+P` → `Tasks: Run Task` 에서 "서버 + 웹 함께 실행", "3. 앱 실행 - 크롬 / 에뮬레이터", "검사: 서버 테스트 / 웹 / 앱" 을 고를 수 있습니다.

## 내 주제를 고치려면

| 바꾸는 것 | 고치는 파일 |
|---|---|
| 서비스 이름 · 화면 문구 | `web/src/lib/brand.ts` · `app/lib/brand.dart` |
| 언어별 문구 | `web/src/lib/i18n/` (ko · en · zh · zht · ja) |
| 향토 음식 | `web/src/lib/jejuFoods.ts` (고친 뒤 앱 JSON 다시 만들기) |
| 네 권역 · 명소 | `web/src/lib/jejuZones.ts` · `web/src/lib/foreignerSpots.ts` · 서버 `/foreigner-spots` |
| 챗봇 역할 | `api/services/chat.py` 의 규칙 문구 (무료 횟수는 `chat_usage.py`) |
| 색 · 모서리 · 글꼴 | `web/src/app/globals.css` · `app/lib/theme.dart` ([디자인 기준](docs/design.md)) |

## 쓰는 외부 서비스 (모두 무료 등급)

Supabase(DB · 구글 로그인) · Google Gemini(챗봇) · Google 지도(지도 보기 · 길 찾기 링크) · 한국관광공사 TourAPI · 포토코리아(관광사진 정보, 공공데이터포털) · 위키미디어 공용(사진) · Vercel(배포)
