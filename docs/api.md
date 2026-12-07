# API 명세 — 몬딱 제주

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`). 배포한 서버는 `PUBLIC_API_URL`(예: `https://jeju-hanbakwi-api-xi.vercel.app`)을 앞에 붙입니다 — 배포 환경에서는 요청 주소가 `http` 로 보일 수 있어, https 웹에서 사진이 막히지 않게 하려는 것입니다. 사진 파일은 `api/static/photos/` 에 있고 서버가 `/photos/…` 로 내줍니다.
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

### ForeignerSpot (외국인 여행자용 명소 — 내 주제)

```json
{
  "id": 1,
  "slug": "seongsan",
  "ko": "성산일출봉",
  "roman": "Seongsan Ilchulbong",
  "en": "Seongsan Sunrise Peak",
  "zh": "城山日出峰",
  "ja": "城山日出峰",
  "zht": "城山日出峰",
  "area": "동부",
  "kind": "오름·산",
  "address": "서귀포시 성산읍 성산리",
  "lat": 33.4581,
  "lng": 126.9426,
  "map_query": "성산일출봉",
  "blurb_en": "A volcanic crater rising from the sea. About 30 minutes of stairs to the top.",
  "blurb_zh": "从海上升起的火山口，登顶要爬约30分钟的台阶。",
  "blurb_ja": "海からそびえる火山の噴火口。頂上までは階段で約30分です。",
  "blurb_zht": "從海上升起的火山口，登頂要爬約30分鐘的階梯。",
  "tip_ko": "해 뜨기 한 시간 전에 출발하세요. 정상까지 계단이 이어져요.",
  "free": false,
  "indoor": false,
  "stay_minutes": 90,
  "english_sign": true,
  "image_url": "/foreigner-spots/seongsan.jpg",
  "image_credit": "Bernard Gagnon · CC0",
  "image_source_url": "https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_01.jpg",
  "gallery": [
    {
      "image_url": "https://jeju-hanbakwi-api-xi.vercel.app/gallery/seongsan-1.jpg",
      "image_credit": "한국관광공사 · 공공누리 제3유형 · TourAPI",
      "image_source_url": "https://tong.visitkorea.or.kr/cms/resource/..."
    }
  ]
}
```

- 이름 여섯 가지: `ko`(기사님께 보여 줄 한글) · `roman`(소리 나는 대로) · `en`(영어) · `zh`(중국어 간체) · `ja`(일본어) · `zht`(중국어 번체 — 대만 · 홍콩).
- 한 줄 소개: `blurb_en` · `blurb_zh` · `blurb_ja` · `blurb_zht`. 웹의 언어별 화면이 이 중 하나를 고릅니다. 번역이 아직 없으면 빈 문자열 `""` 입니다.
- `area`: 제주시 · 서귀포시 · 동부 · 서부 (`/meta` 의 `areas` 와 같음)
- `kind`: 바다 · 오름·산 · 폭포 · 숲 · 시장 · 역사 · 문화 · 걷기
- `image_url` 은 **웹(`web/public`)에 있는 사진의 경로**입니다. 웹은 그대로 쓰고, 앱은 같은 사진을 앱 안(`app/assets/foreigner/spots/`)에 넣어 두고 **파일 이름**으로 찾습니다(서버가 꺼져도 사진이 보이게). 사진은 모두 CC0 · 퍼블릭 도메인입니다.
- `gallery` 는 자세히 보기 창의 **사진 갤러리**에 대표 사진(`image_url`) 다음으로 넣을 사진입니다(곳마다 2~5장, 없으면 `[]`). 대표 사진과 달리 **우리 서버가 내주는 사진**이라 `image_url` 이 서버 주소까지 붙은 완전한 주소이고, 웹 · 앱 모두 그대로 씁니다.
  - 사진은 한국관광공사 TourAPI 의 공공누리 제1유형(출처 표시) · 제3유형(출처 표시 + 변경 금지) 사진을 받은 그대로 씁니다. 사진마다 `image_credit` 을 보이는 곳에 적고, **자르지 말고 통째로**(`object-contain`) 보여 줍니다.
- `free` · `indoor` · `stay_minutes` · `english_sign` 은 수업용 샘플 값이라 실제와 다를 수 있습니다.
- 데이터는 샘플 20곳입니다(`supabase/seed_foreigner_spots.sql`). 한국관광공사 영문 관광정보 서비스 키가 생기면 그 데이터로 바꿉니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/foreigner-spots` | - | 외국인 여행자용 명소 목록 |
| GET | `/foreigner-spots/{slug}` | - | 외국인 여행자용 명소 한 곳 (없으면 404) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| POST | `/chat` | 필요 | 한국어 도우미 챗봇 (외국인 여행자용 — 내 주제). 계정마다 하루 무료 횟수(기본 30번), 그 뒤는 본인 키 |
| GET | `/chat/usage` | 필요 | 오늘 챗봇 무료 횟수가 몇 번 남았는지 |
| GET | `/me/consent` | 필요 | 개인정보 수집·이용 동의 여부 (지금 동의서 버전) |
| POST | `/me/consent` | 필요 | 동의하기 (화면이 보여 준 동의서 버전) |
| DELETE | `/me/consent` | 필요 | 동의 철회 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |
| GET | `/admin/spots` | 관리자 | 탐색 관광지 목록 (숨긴 곳 포함, 검색 · 커서) |
| POST | `/admin/spots` | 관리자 | 관광지 추가 |
| PATCH | `/admin/spots/{id}` | 관리자 | 관광지 고치기 · 숨김 · 되돌리기 (보낸 칸만) |
| GET | `/admin/foreigner-spots` | 관리자 | 외국인 명소 목록 (숨긴 곳 포함, 검색 · 커서) |
| POST | `/admin/foreigner-spots` | 관리자 | 외국인 명소 추가 |
| PATCH | `/admin/foreigner-spots/{id}` | 관리자 | 외국인 명소 고치기 · 숨김 · 되돌리기 (보낸 칸만) |
| GET | `/admin/users` | 관리자 | 사용자 목록 (이메일 검색 · 커서) |
| PATCH | `/admin/users/{id}` | 관리자 | 이용 정지 · 해제 |
| POST | `/admin/ai/proposals` | 관리자 | AI(Gemini)에게 지시해 여행지 수정안 받기 (저장은 하지 않음) |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `page` | `1` | 쪽 번호(1부터). 웹이 씁니다 |
| `cursor` | `20` | 앞 응답의 `next_cursor`. 주면 `page` 대신 "그 번호 다음부터" 받습니다. 앱의 '더 보기'가 씁니다 |
| `size` | `20` | 한 번에 받는 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20, "next_cursor": 20 }
```

- `total` 은 조건에 맞는 전체 개수입니다.
- `next_cursor` 는 뒤에 더 있을 때 이번 묶음의 마지막 `id`, 끝이면 `null` 입니다.
- 검색어(`q`)의 기호는 지우고 씁니다(30자까지).


### GET /foreigner-spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `area` | `동부` | 권역(제주시 · 서귀포시 · 동부 · 서부). 다른 값이면 `422` |
| `indoor` | `true` / `false` | 실내 / 실외 (비 오는 날 고르기) |

응답(이름 순이 아니라 `id` 순):

```json
{ "items": [ ForeignerSpot, ... ], "total": 20 }
```

### GET /foreigner-spots/{slug}

`slug` 는 `seongsan` 처럼 영문 소문자 이름입니다. 없으면 `404`.

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### POST /chat

외국인 여행자를 돕는 한국어 도우미입니다. 장소 · 음식 이름 같은 고유명사를 글자 그대로 옮기지 않고,
읽는 법 · 글자의 뜻 · 실제로 무엇인지 · 쓸 만한 한국어 한마디까지 풀어 알려 줍니다.
AI(Gemini)는 서버만 부르고, 화면은 이 주소만 부릅니다.

**로그인이 필요합니다**(`Authorization: Bearer <구글 로그인 토큰>`). AI 비용을 마구 쓰지 못하게 하려는 것입니다.
**지금 버전의 개인정보 수집·이용 동의**(`POST /me/consent`)도 있어야 합니다. 없으면 AI 를 부르지 않고 `403`.

| 쓰는 키 | 언제 | 횟수 |
|---|---|---|
| 서버 키 | `X-Gemini-Key` 머리글이 없을 때 | 계정마다 **하루 30번** 무료(한국 시각 0시에 다시 채워짐). 서버 전체로도 **하루 500번**까지 |
| 본인 키 | 머리글 `X-Gemini-Key: <Google AI Studio 키>` 를 보낼 때 | 하루 횟수 · 서버 전체 횟수를 쓰지 않음 |

- 본인 키는 화면(브라우저 · 앱) 안에만 저장하고 질문할 때만 보냅니다. 서버는 그 키를 DB · 기록에 남기지 않습니다.
- 어떤 키든 **1분에 5번**까지. 넘으면 `429`.
- 세 숫자는 서버 환경변수로 바꿉니다(코드 · 화면은 그대로): `CHAT_FREE_PER_DAY`(기본 30), `CHAT_PER_MINUTE`(기본 5), `CHAT_SERVER_PER_DAY`(기본 500). 화면은 숫자를 글에 적지 않고, 남은 횟수는 서버가 준 값을 씁니다.
- 서버 전체 하루 횟수는 사용자가 몰려도 서버 키의 비용 · Gemini 한도가 넘치지 않게 하는 안전장치입니다. 닿으면 개인 횟수가 남았어도 그날은 서버 키를 쓰지 않습니다(`402`).
- 서버는 "누가 · 언제 · 어떤 키로"만 `chat_usage` 표에 적습니다(질문 · 답 · 키는 적지 않음). 서버 키로 묻다 실패하면 그 한 번은 세지 않습니다.

요청:

```json
{
  "lang": "en",
  "messages": [
    { "role": "user", "text": "What is 몸국?" }
  ]
}
```

- `lang`: 답할 언어. `en` · `zh`(간체) · `zht`(번체) · `ja` · `ko`. 다른 값이면 `422`.
- `messages`: 지금까지 나눈 말, 오래된 것부터. 1~12개, 마지막은 `user`. `role` 은 `user` · `assistant`. `text` 는 사람 말(`user`) 1~500자, 도우미의 지난 답(`assistant`)은 4000자까지. 어기면 `422`.
- 서버는 대화를 저장하지 않습니다. 화면이 매번 지난 말을 함께 보냅니다.

응답:

```json
{ "reply": "몸국 (Momguk) ...", "key_source": "server", "free_left": 29 }
```

- `reply` 는 꾸밈 기호(표 · 굵은 글씨) 없는 글이고, 줄바꿈과 `- ` 목록만 씁니다.
- `key_source`: 이번 답에 쓴 키(`server` · `user`). `free_left`: 오늘 남은 무료 횟수(0~하루 횟수).

오류(`detail` 에 까닭):

| 상태 | 뜻 | 화면이 할 일 |
|---|---|---|
| `401` | 로그인하지 않았거나 토큰이 만료됨 | 로그인 버튼 |
| `403` | 지금 버전의 개인정보 동의가 없음(안 했거나 철회함) | 동의 창 |
| `423` | 관리자가 이 계정을 이용 정지함 | 이용 정지 안내(동의 창을 띄우지 않음) |
| `402` | 오늘 무료 횟수를 다 썼거나 서버 전체 하루 횟수에 닿았고, 본인 키도 없음 | 본인 키 입력 칸 · 내일 다시 채워진다는 안내 |
| `400` | 보낸 본인 키를 Gemini 가 받지 않음(틀린 키) | 키를 다시 확인하라는 안내 |
| `429` | 1분에 5번을 넘김 | 잠시 뒤에 |
| `503` | 서버에 AI 키가 없음(본인 키 없이 물을 때) | 쉬는 중 |
| `502` | AI 가 응답하지 않거나 답을 주지 않음 | 다시 보내기 |

### GET /chat/usage

로그인이 필요합니다. 챗봇 창을 열 때 오늘 남은 무료 횟수를 보여 주려고 부릅니다(한국 시각 0시부터 센 것).

```json
{ "free_total": 30, "free_used": 1, "free_left": 29 }
```

- `free_total` 은 하루 무료 횟수(`CHAT_FREE_PER_DAY`), `free_used` 는 오늘 쓴 횟수입니다. 서버 전체 하루 횟수에 닿은 날은 `free_left` 가 `0` 입니다.

### 개인정보 동의 `/me/consent`

로그인이 필요합니다. 챗봇을 쓰기 전에 받는 개인정보 수집·이용 동의를 서버 DB(`privacy_consents`)에 버전과 함께 남깁니다.
동의서 본문은 [privacy.md](privacy.md), 지금 버전은 서버 `services/consent.py` 의 `CONSENT_VERSION` 입니다.
동의서가 바뀌어 버전이 오르면 예전 버전 동의는 인정하지 않아 다시 동의받습니다.

- `GET /me/consent` → 지금 버전에 동의했는지

```json
{ "version": "2026-12-04", "agreed": false, "agreed_at": null }
```

- `POST /me/consent` 요청 `{ "version": "2026-12-04" }` → `201` 위와 같은 모양(`agreed: true`, `agreed_at` 은 동의 시각). 이미 동의했으면 새로 적지 않고 그 시각을 돌려줌.
  - `version` 은 화면이 보여 준 동의서의 버전입니다. 서버의 지금 버전과 다르면 `409`(화면이 예전 글을 보여 줌 → 새로 고침).
- `DELETE /me/consent` → `204` 동의 철회. 줄을 지우지 않고 철회 시각을 적습니다. 그 뒤 `/chat` 은 `403`.
- 사용자는 로그인 토큰으로만 정합니다(본문의 사용자 ID 는 받지 않음).

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com", "is_admin": false, "suspended": false }
```

- `is_admin`: 관리자 메뉴를 보일지. 관리자는 서버 환경변수 `ADMIN_EMAILS` 에 적힌 이메일로 로그인한 사람입니다. 메뉴를 숨기는 것은 편의일 뿐이고, 막는 일은 서버의 `/admin` 주소가 합니다.
- `suspended`: 이용이 정지된 계정인지. 정지되면 `/chat`, `/chat/usage` 가 `423` 입니다(`403` 은 "동의 없음"이라 번호를 나눔). 동의 · 보기 · 철회(`/me/consent`)는 정지돼도 됩니다.

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)

## 관리자 `/admin`

관리자만 씁니다. 로그인하지 않았으면 `401`, 관리자가 아니면 `403` 입니다.
관리자는 서버 환경변수 `ADMIN_EMAILS`(쉼표로 구분)에 적힌 이메일로 구글 로그인한 사람입니다.

**지우는 주소는 없습니다.** 여행지는 "숨김", 사용자는 "이용 정지"로 대신하며 둘 다 되돌릴 수 있습니다.
찜 · 일정 · 챗봇 기록이 여행지와 사용자를 가리키고 있어서, 지우면 그 기록이 깨지기 때문입니다.

- 숨긴 여행지는 일반 주소(`/spots`, `/spots/{id}`, `/foreigner-spots`, `/foreigner-spots/{slug}`)에 나오지 않습니다(상세는 `404`).
- 목록은 커서 방식으로 나눠 받습니다: 처음에는 `cursor` 없이, 다음부터는 앞 응답의 `next_cursor` 를 `cursor` 로 보냅니다. `size`(1~50, 기본 20).
  응답 `{ "items": [...], "next_cursor": 20 }` — `next_cursor` 는 뒤에 더 있으면 이번 묶음 마지막 줄의 번호, 끝이면 `null`. 화면은 `null` 이 아니면 '더 보기' 단추를 보입니다.
  - 쪽 번호 대신 커서를 쓰는 까닭: 관리자가 숨기거나 추가하는 사이에도 "마지막으로 받은 번호 다음부터"라 겹치거나 빠지는 줄이 없습니다. 전체 개수도 세지 않아 빠릅니다.
- 검색어(`q`)의 기호는 지우고 씁니다(30자까지).

### 탐색 관광지 `/admin/spots`

- `GET /admin/spots?q=폭포&hidden=false&cursor=20&size=20` → 목록(`id` 작은 순, 커서는 `id`). `hidden`: `true` 숨긴 곳만, `false` 보이는 곳만, 없으면 전부. `q` 는 이름 · 한 줄 소개에서 찾습니다.
  - `items` 는 `Spot` 에 `hidden`(숨김 여부) · `source`(`sample` · `tourapi` · `admin`)가 더해진 모양입니다.
- `POST /admin/spots` → `201` 만든 한 곳. 필수: `title`(1~60자), `category`, `area`. 선택: `address`, `one_liner`, `overview`, `theme_tags`(5개까지), `indoor`, `lat`, `lng`, `image_url`, `image_credit`, `image_source_url`.

```json
{ "title": "새 오름", "category": "관광지", "area": "동부", "one_liner": "해 뜨는 오름", "theme_tags": ["오름"] }
```

- `PATCH /admin/spots/{id}` → 고친 한 곳. **보낸 칸만** 고칩니다. 숨기기 `{ "hidden": true }`, 되돌리기 `{ "hidden": false }`. 없는 곳이면 `404`.
- `category` · `area` · `theme_tags` 는 `/meta` 의 선택지만 됩니다. 다르면 `422`.

### 외국인 명소 `/admin/foreigner-spots`

- `GET /admin/foreigner-spots?q=폭포&hidden=false&cursor=20&size=20` → 목록(`id` 작은 순, 커서는 `id`). `q` 는 한글 · 영어 이름 · slug 에서 찾습니다. `items` 는 `ForeignerSpot` 에 `hidden` 이 더해진 모양입니다(`gallery` 는 빠짐).
- `POST /admin/foreigner-spots` → `201` 만든 한 곳. 필수: `slug`(영문 소문자 · 숫자 · `-`, 2~40자), `ko`, `roman`, `en`, `area`, `kind`. 나머지 칸(`zh` · `ja` · `zht` · `blurb_*` · `tip_ko` · `address` · `lat` · `lng` · `map_query` · `free` · `indoor` · `stay_minutes` · `english_sign` · `image_url` · `image_credit` · `image_source_url`)은 선택입니다. 같은 `slug` 가 있으면(숨긴 곳 포함) `409`.

```json
{ "slug": "hallasan", "ko": "한라산", "roman": "Hallasan", "en": "Hallasan Mountain", "area": "제주시", "kind": "오름·산" }
```

- `PATCH /admin/foreigner-spots/{id}` → 고친 한 곳. 보낸 칸만 고치고, 숨김 · 되돌리기도 `hidden` 으로 합니다. `slug` 는 주소에 쓰여 바꾸지 않습니다.
- `area` 는 네 권역, `kind` 는 `바다` · `오름·산` · `폭포` · `숲` · `시장` · `역사` · `문화` · `걷기` 중 하나. 다르면 `422`.
- `image_url` 은 웹 사진 경로(`/foreigner-spots/이름.jpg`) 또는 `https://` 주소만 됩니다.

### AI 도우미 `/admin/ai/proposals`

관리자가 "외국인 명소에 우도 땅콩아이스크림 가게 추가해 줘"처럼 글로 시키면, AI(Gemini, 서버 키)가 **수정안**을 만들어 돌려줍니다.
**이 주소는 아무것도 저장하지 않습니다.** 화면이 수정안을 하나씩 보여 주고, 관리자가 [적용]을 누르면 위의 `POST` · `PATCH` 주소로 저장합니다.

- `POST /admin/ai/proposals` 요청 `{ "kind": "foreigner-spots", "instruction": "사진 없는 곳 숨겨 줘" }`
  - `kind`: `spots`(탐색 관광지) 또는 `foreigner-spots`(외국인 명소). `instruction`: 1~500자.
- 응답 `200`:

```json
{
  "summary": "한 곳을 추가하고 한 곳을 숨기는 안입니다.",
  "proposals": [
    { "op": "add", "target": null, "name": "우도 땅콩아이스크림", "fields": { "slug": "udo-peanut-icecream", "ko": "우도 땅콩아이스크림", "roman": "Udo Ttangkong Aiseukeurim", "en": "Udo Peanut Ice Cream", "area": "동부", "kind": "문화" }, "before": null, "reason": "요청한 가게 추가" },
    { "op": "hide", "target": 7, "name": "용두암", "fields": { "hidden": true }, "before": { "hidden": false }, "reason": "사진이 없음" }
  ],
  "dropped": ["id 999 는 없는 곳이라 뺐습니다."]
}
```

- `op`: `add`(추가) · `update`(고치기) · `hide`(숨김) · `restore`(되돌리기). `target` 은 고칠 곳의 `id`(추가는 `null`), `before` 는 바뀌는 칸의 지금 값(추가는 `null`).
- 적용 방법: `add` → `POST /admin/{kind}` 에 `fields`, 나머지 → `PATCH /admin/{kind}/{target}` 에 `fields`.
- 서버가 수정안을 거릅니다. 위 추가 · 고치기와 같은 규칙(필수 칸 · 글자 수 · 선택지 · 제주 좌표 범위 · slug 겹침)에 맞지 않거나, 없는 `id` 를 가리키거나, 바뀌는 것이 없는 안은 빼고 까닭을 `dropped` 에 적습니다. 한 번에 10개까지.
- **사진 칸(`image_url` · `image_credit` · `image_source_url`)은 AI 가 건드리지 않습니다.** 주소 · 좌표 · 소개 글은 AI 가 쓴 것이라 틀릴 수 있어, 화면이 "확인 필요"로 표시합니다.
- 오류: AI 키가 없으면 `503`, AI 가 답하지 못했거나 답 모양이 틀리면 `502`.

### 사용자 `/admin/users`

- `GET /admin/users?q=gmail&cursor=15&size=20` → 최근 가입한 순. 커서는 가입 순서 번호(사용자 `id` 와 다름). `q` 는 이메일 일부.

```json
{ "items": [ { "id": "UUID", "email": "user@example.com", "suspended": false, "created_at": "2026-12-01T03:00:00+00:00", "chat_count": 3 } ], "next_cursor": null }
```

- `chat_count` 는 챗봇을 쓴 횟수입니다(질문 내용은 남기지 않음).
- `PATCH /admin/users/{id}` 요청 `{ "suspended": true }` → 고친 한 명. 해제는 `{ "suspended": false }`. 없는 사용자면 `404`, 관리자가 자기 자신을 정지하면 `400`.
