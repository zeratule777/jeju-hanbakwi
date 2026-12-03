-- cloud_setup.sql — 클라우드 Supabase 를 한 번에 준비 (로컬 Docker DB 의 데이터를 그대로 옮김)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.

-- 001_init.sql — 제주 한 바퀴 기본 테이블
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 실행합니다. (여러 번 실행해도 안전)

-- 1) 관광지 ---------------------------------------------------------------
create table if not exists public.spots (
  id          bigint generated always as identity primary key,
  source      text not null default 'sample',        -- 어디서 온 데이터인가 (sample / tourapi)
  source_id   text not null,                          -- 원본의 고유 번호
  title       text not null,
  category    text not null,                          -- 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
  area        text not null,                          -- 제주시 · 서귀포시 · 동부 · 서부
  address     text not null default '',
  lat         double precision,
  lng         double precision,
  image_url   text,
  overview    text not null default '',               -- 원본 소개 글
  one_liner   text not null default '',               -- 우리가 붙인 한 줄 소개
  theme_tags  text[] not null default '{}',           -- 우리가 붙인 테마 태그
  indoor      boolean not null default false,         -- 우리가 붙인 실내/실외
  updated_at  timestamptz not null default now(),
  unique (source, source_id)                          -- 같은 원본을 다시 받아도 한 줄만 유지
);

create index if not exists spots_theme_tags_idx on public.spots using gin (theme_tags);
create index if not exists spots_area_idx on public.spots (area);

-- 2) 찜 -------------------------------------------------------------------
create table if not exists public.favorites (
  user_id     uuid   not null references auth.users (id) on delete cascade,
  spot_id     bigint not null references public.spots (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, spot_id)                      -- 같은 곳을 두 번 찜할 수 없음
);

-- 3) 저장한 일정 ------------------------------------------------------------
create table if not exists public.trips (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  itinerary   jsonb not null,
  created_at  timestamptz not null default now()
);

create index if not exists trips_user_idx on public.trips (user_id, created_at desc);

-- 4) 보안 ------------------------------------------------------------------
-- 행 단위 보안(RLS)을 켜고 정책을 하나도 만들지 않습니다.
-- => 웹·앱이 가진 공개 키(anon)로는 이 테이블을 읽을 수도 쓸 수도 없습니다.
-- => 비밀 키(service_role)를 가진 우리 서버(FastAPI)만 접근합니다.
alter table public.spots     enable row level security;
alter table public.favorites enable row level security;
alter table public.trips     enable row level security;

revoke all on public.spots, public.favorites, public.trips from anon, authenticated;
grant  all on public.spots, public.favorites, public.trips to service_role;

-- 002_image_credit.sql — 사진 출처 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 001 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 공개 라이선스(CC BY 등) 사진은 "누가 찍었고 어떤 라이선스인지"를 함께 보여 줘야 쓸 수 있습니다.
-- 그래서 사진 주소 옆에 출처를 같이 저장합니다.

alter table public.spots add column if not exists image_credit     text;  -- 예: "홍길동 · CC BY-SA 4.0"
alter table public.spots add column if not exists image_source_url text;  -- 사진 원본 설명 쪽 주소

-- 003_foreigner_spots.sql — 내 주제: 외국인 여행자용 명소 테이블
-- Supabase 대시보드 > SQL Editor 에서 002 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 기존 spots 와 따로 둔 이유: 외국인에게 필요한 칸(소리 나는 대로 이름 · 영어 이름 · 영어 소개 ·
-- 영어 안내판 여부)이 spots 에는 없고, 강사 쪽 spots 데이터와 섞이지 않게 하려고.

create table if not exists public.foreigner_spots (
  id               bigint generated always as identity primary key,
  slug             text not null unique,                 -- 주소에 쓰는 영문 이름 (seongsan)
  ko               text not null,                        -- 한글 이름 (기사님께 보여 줄 이름)
  roman            text not null,                        -- 소리 나는 대로
  en               text not null,                        -- 영어 이름
  area             text not null,                        -- 제주시 · 서귀포시 · 동부 · 서부
  kind             text not null,                        -- 바다 · 오름·산 · 폭포 · 숲 · 시장 · 역사 · 문화 · 걷기
  address          text not null default '',
  lat              double precision,
  lng              double precision,
  map_query        text not null default '',             -- 지도에서 찾을 이름
  blurb_en         text not null default '',             -- 영어 한 줄 소개
  tip_ko           text not null default '',             -- 외국인 여행자에게 주는 한마디
  free             boolean not null default false,       -- (샘플 값) 입장료 없음
  indoor           boolean not null default false,       -- (샘플 값) 비 오는 날에도 좋음
  stay_minutes     integer not null default 60,          -- (샘플 값) 둘러보는 대략 시간
  english_sign     boolean not null default false,       -- (샘플 값) 영어 안내판 있음
  image_url        text,                                 -- 웹(web/public) 기준 사진 경로
  image_credit     text,                                 -- "저작자 · 라이선스"
  image_source_url text,
  updated_at       timestamptz not null default now()
);

create index if not exists foreigner_spots_area_idx on public.foreigner_spots (area);

-- 001 과 같은 보안: 공개 키로는 못 읽고, 비밀 키를 가진 우리 서버만 읽습니다.
alter table public.foreigner_spots enable row level security;
revoke all on public.foreigner_spots from anon, authenticated;
grant  all on public.foreigner_spots to service_role;

-- 관광지 68곳 (로컬 DB 에서 내보냄) ---------------------------------------
insert into public.spots (source, source_id, title, category, area, address, lat, lng, image_url, overview, one_liner, theme_tags, indoor, image_credit, image_source_url) values
  ('sample', 'S001', '성산일출봉', '관광지', '동부', '제주특별자치도 서귀포시 성산읍', 33.4581, 126.9426, '/photos/S001.jpg', '바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다. 정상까지 계단길로 30분쯤 걸리며 유네스코 세계자연유산입니다.', '바다 위로 솟은 분화구에 올라 일출을 보는 제주의 대표 명소입니다.', '{바다,오름,사진}'::text[], false, 'Korea.net / Korean Culture and Information Service · CC BY-SA 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg'),
  ('sample', 'S002', '한라산 어리목 탐방로', '관광지', '제주시', '제주특별자치도 제주시 해안동', 33.393, 126.496, '/photos/S002.jpg', '한라산 윗세오름까지 이어지는 탐방로입니다. 숲길과 탁 트인 고원 풍경을 함께 볼 수 있어 걷기를 좋아하는 여행자에게 맞습니다.', '한라산 윗세오름까지 이어지는 탐방로입니다.', '{오름,숲}'::text[], false, 'Basile Morin · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Wooden_staircase_steps_in_the_forest_of_Hallasan_Park_Eorimok_Trail_at_dusk_on_Jeju_Island_in_South_Korea.jpg'),
  ('sample', 'S003', '만장굴', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.5284, 126.7716, '/photos/S003.jpg', '용암이 흘러 만든 길이 수 킬로미터의 용암동굴입니다. 동굴 안은 일 년 내내 서늘하고 비가 와도 둘러볼 수 있습니다.', '용암이 흘러 만든 길이 수 킬로미터의 용암동굴입니다.', '{}'::text[], true, 'Gary Cycles · CC BY 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Manjanggul_Lava_tube.jpg'),
  ('sample', 'S004', '협재해수욕장', '관광지', '서부', '제주특별자치도 제주시 한림읍', 33.394, 126.2397, '/photos/S004.jpg', '에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다. 물이 얕아 아이와 놀기에도 좋습니다.', '에메랄드빛 얕은 바다와 흰 모래, 건너편 비양도 풍경으로 사랑받는 해변입니다.', '{바다,아이와}'::text[], false, 'Lcarrion88 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg'),
  ('sample', 'S005', '우도', '관광지', '동부', '제주특별자치도 제주시 우도면', 33.506, 126.953, '/photos/S005.jpg', '성산항에서 배로 15분이면 닿는 섬입니다. 자전거나 전기차로 해안도로를 한 바퀴 돌며 하얀 해변과 등대를 둘러봅니다.', '성산항에서 배로 15분이면 닿는 섬입니다.', '{바다,드라이브}'::text[], false, 'Integral · CC BY-SA 2.0 kr · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Red_algal_nodule_beach.JPG'),
  ('sample', 'S006', '천지연폭포', '관광지', '서귀포시', '제주특별자치도 서귀포시 천지동', 33.2469, 126.5544, '/photos/S006.jpg', '숲길을 따라 조금 걸으면 만나는 폭포입니다. 길이 평탄해 부모님과 함께 걷기 좋고 밤에도 조명이 켜집니다.', '숲길을 따라 조금 걸으면 만나는 폭포입니다.', '{숲,폭포}'::text[], false, 'Martin Chen · CC BY 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg'),
  ('sample', 'S007', '정방폭포', '관광지', '서귀포시', '제주특별자치도 서귀포시 동홍동', 33.2448, 126.5718, '/photos/S007.jpg', '폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다. 계단을 내려가면 폭포 가까이에서 물보라를 느낄 수 있습니다.', '폭포수가 바다로 바로 떨어지는 보기 드문 해안 폭포입니다.', '{바다,폭포}'::text[], false, 'Abasaa · Public domain · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG'),
  ('sample', 'S008', '섭지코지', '관광지', '동부', '제주특별자치도 서귀포시 성산읍', 33.424, 126.931, '/photos/S008.jpg', '바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다. 등대와 성산일출봉이 한눈에 들어와 사진 찍기 좋습니다.', '바다로 길게 뻗은 해안 언덕을 따라 걷는 산책로입니다.', '{바다,오름,사진}'::text[], false, 'song songroov · CC BY 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio_-_song_songroov_(7).jpg'),
  ('sample', 'S009', '오설록 티뮤지엄', '문화시설', '서부', '제주특별자치도 서귀포시 안덕면', 33.3059, 126.2895, '/photos/S009.jpg', '넓은 녹차밭 옆에 있는 차 박물관이자 카페입니다. 차 문화 전시를 보고 녹차 디저트를 맛볼 수 있습니다.', '넓은 녹차밭 옆에 있는 차 박물관이자 카페입니다.', '{박물관,카페}'::text[], true, '골뱅이 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:O%27Sulloc_Tea_Museum,_Jeju_(%EC%98%A4%EC%84%A4%EB%A1%9D_%EB%85%B9%EC%B0%A8%EB%B0%95%EB%AC%BC%EA%B4%80,_%EC%A0%9C%EC%A3%BC)_-_panoramio.jpg'),
  ('sample', 'S010', '아쿠아플라넷 제주', '문화시설', '동부', '제주특별자치도 서귀포시 성산읍', 33.4329, 126.9279, '/photos/S010.jpg', '대형 수조와 해양 생물 전시, 공연을 볼 수 있는 실내 아쿠아리움입니다. 비 오는 날 아이와 가기 좋은 곳으로 꼽힙니다.', '대형 수조와 해양 생물 전시, 공연을 볼 수 있는 실내 아쿠아리움입니다.', '{아이와}'::text[], true, 'Camodr25 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Hanwha_Aquaplanet_Jeju_Island_Entrance.JPG'),
  ('sample', 'S011', '제주민속촌', '관광지', '동부', '제주특별자치도 서귀포시 표선면', 33.3222, 126.842, '/photos/S011.jpg', '옛 제주의 초가와 마을 모습을 재현한 민속 마을입니다. 전통 생활 도구와 민속 체험으로 제주의 역사를 살펴봅니다.', '옛 제주의 초가와 마을 모습을 재현한 민속 마을입니다.', '{체험,역사}'::text[], false, 'G41rn8 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Korean_Folk_Village_IMG_2127.jpg'),
  ('sample', 'S012', '국립제주박물관', '문화시설', '제주시', '제주특별자치도 제주시 건입동', 33.5136, 126.549, '/photos/S012.jpg', '선사 시대부터 근현대까지 제주의 역사와 문화를 전시하는 박물관입니다. 어린이 체험 전시실도 있습니다.', '선사 시대부터 근현대까지 제주의 역사와 문화를 전시하는 박물관입니다.', '{박물관,체험,역사,아이와}'::text[], true, 'Republic of Korea from Seoul, Republic of Korea · CC BY-SA 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_10_(15926202611).jpg'),
  ('sample', 'S013', '넥슨컴퓨터박물관', '문화시설', '제주시', '제주특별자치도 제주시 노형동', 33.4722, 126.4833, '/photos/S013.jpg', '컴퓨터와 게임의 역사를 직접 만지고 해 보며 둘러보는 박물관입니다. 옛 게임을 즐길 수 있어 아이와 어른 모두 좋아합니다.', '컴퓨터와 게임의 역사를 직접 만지고 해 보며 둘러보는 박물관입니다.', '{박물관,역사,아이와}'::text[], true, 'Narnars0 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Nexon_Computer_Museum.jpg'),
  ('sample', 'S014', '사려니숲길', '관광지', '동부', '제주특별자치도 제주시 조천읍', 33.4259, 126.6373, '/photos/S014.jpg', '삼나무가 빽빽한 평탄한 숲길입니다. 경사가 거의 없어 천천히 걷기 좋고 안개 낀 날의 분위기가 특히 좋습니다.', '삼나무가 빽빽한 평탄한 숲길입니다.', '{숲}'::text[], false, '기나ㅏㄴ · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:%EC%82%AC%EB%A0%A4%EB%8B%88%EC%88%B2%EA%B8%B8_%EC%99%B8%EB%B6%80_%EB%AA%A8%EC%8A%B5.jpg'),
  ('sample', 'S015', '비자림', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.4898, 126.8114, '/photos/S015.jpg', '수백 년 된 비자나무가 모여 있는 숲입니다. 붉은 화산송이 길을 따라 40분쯤 가볍게 산책할 수 있습니다.', '수백 년 된 비자나무가 모여 있는 숲입니다.', '{숲}'::text[], false, 'Sgroey · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Bijarim_nutmeg_forest_jeju_korea_3.jpg'),
  ('sample', 'S016', '새별오름', '관광지', '서부', '제주특별자치도 제주시 애월읍', 33.3663, 126.357, '/photos/S016.jpg', '가을 억새로 유명한 오름입니다. 20~30분이면 정상에 올라 제주 서쪽 들판과 바다를 내려다볼 수 있습니다.', '가을 억새로 유명한 오름입니다.', '{오름}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_03.jpg'),
  ('sample', 'S017', '용머리해안', '관광지', '서부', '제주특별자치도 서귀포시 안덕면', 33.2318, 126.3146, '/photos/S017.jpg', '파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다. 물때와 날씨에 따라 출입이 제한되니 미리 확인해야 합니다.', '파도가 깎은 층층의 사암 절벽을 따라 걷는 해안입니다.', '{바다}'::text[], false, 'Sadopaul · CC BY 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Cliff_at_Yongmeori_Beach_(2025-01)_2.jpg'),
  ('sample', 'S018', '카멜리아힐', '관광지', '서부', '제주특별자치도 서귀포시 안덕면', 33.2898, 126.3704, '/photos/S018.jpg', '겨울 동백꽃으로 유명한 정원입니다. 계절마다 수국과 여러 꽃이 피어 사진 찍는 여행자가 많이 찾습니다.', '겨울 동백꽃으로 유명한 정원입니다.', '{사진}'::text[], false, '골뱅이 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Waterfall,_Camellia_Hill,_Jeju_(%ED%8F%AD%ED%8F%AC,_%EC%A0%9C%EC%A3%BC_%EC%B9%B4%EB%A9%9C%EB%A6%AC%EC%95%84%ED%9E%90)_-_panoramio.jpg'),
  ('sample', 'S019', '동문재래시장', '쇼핑', '제주시', '제주특별자치도 제주시 이도일동', 33.512, 126.5283, '/photos/S019.jpg', '제주시에서 가장 큰 재래시장입니다. 해산물과 감귤, 야시장 먹거리를 구경하며 간단히 식사하기 좋습니다.', '제주시에서 가장 큰 재래시장입니다.', '{시장}'::text[], false, 'thddbwnd · CC BY 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_dongmun_market_4.JPG'),
  ('sample', 'S020', '서귀포매일올레시장', '쇼핑', '서귀포시', '제주특별자치도 서귀포시 서귀동', 33.25, 126.5637, '/photos/S020.jpg', '서귀포 시내에 있는 지붕 덮인 시장입니다. 회와 흑돼지 꼬치 같은 먹거리가 많아 저녁 산책 겸 들르기 좋습니다.', '서귀포 시내에 있는 지붕 덮인 시장입니다.', '{시장}'::text[], true, 'Seefooddiet · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_03.jpg'),
  ('sample', 'S021', '함덕해수욕장', '관광지', '동부', '제주특별자치도 제주시 조천읍', 33.5433, 126.6694, '/photos/S021.jpg', '맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다. 해변 앞에 카페가 많아 쉬어 가기 좋습니다.', '맑고 얕은 바다와 서우봉 산책로가 이어지는 해변입니다.', '{바다,카페}'::text[], false, 'Hong Da Hyeon · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg'),
  ('sample', 'S022', '월정리해변', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.5563, 126.7957, '/photos/S022.jpg', '밝은 물빛과 해변 카페 거리로 알려진 곳입니다. 바다를 보며 커피를 마시고 해안도로 드라이브를 즐깁니다.', '밝은 물빛과 해변 카페 거리로 알려진 곳입니다.', '{바다,카페,드라이브}'::text[], false, 'Sgroey · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg'),
  ('sample', 'S023', '쇠소깍', '관광지', '서귀포시', '제주특별자치도 서귀포시 하효동', 33.2522, 126.6233, '/photos/S023.jpg', '민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다. 전통 배 테우나 카약 체험으로 계곡을 가까이에서 볼 수 있습니다.', '민물과 바닷물이 만나는 깊은 물웅덩이 계곡입니다.', '{체험}'::text[], false, 'Jocelyndurrey · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg'),
  ('sample', 'S024', '산방산', '관광지', '서부', '제주특별자치도 서귀포시 안덕면', 33.241, 126.313, '/photos/S024.jpg', '종 모양으로 우뚝 솟은 바위산입니다. 중턱의 산방굴사까지 오르면 용머리해안과 바다가 한눈에 보입니다.', '종 모양으로 우뚝 솟은 바위산입니다.', '{오름}'::text[], false, 'Korea.net / Korean Culture and Information Service · CC BY-SA 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg'),
  ('sample', 'S025', '본태박물관', '문화시설', '서부', '제주특별자치도 서귀포시 안덕면', 33.3035, 126.392, '/photos/S025.jpg', '노출 콘크리트 건축이 인상적인 박물관입니다. 전통 공예와 현대 미술 전시를 조용히 둘러볼 수 있습니다.', '노출 콘크리트 건축이 인상적인 박물관입니다.', '{박물관}'::text[], true, '김나롱 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:본태박물관.jpg'),
  ('sample', 'S026', '빛의 벙커', '문화시설', '동부', '제주특별자치도 서귀포시 성산읍', 33.4397, 126.899, '/photos/S026.jpg', '옛 통신 벙커를 고쳐 만든 몰입형 미디어아트 전시관입니다. 벽과 바닥 가득 그림과 음악이 펼쳐지는 실내 전시입니다.', '옛 통신 벙커를 고쳐 만든 몰입형 미디어아트 전시관입니다.', '{박물관}'::text[], true, '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/18/3548818_image2_1.jpg'),
  ('sample', 'S027', '제주항공우주박물관', '문화시설', '서부', '제주특별자치도 서귀포시 안덕면', 33.304, 126.2936, '/photos/S027.jpg', '비행기와 우주를 주제로 한 큰 박물관입니다. 실물 항공기 전시와 체험 시설이 많아 아이와 하루 보내기 좋습니다.', '비행기와 우주를 주제로 한 큰 박물관입니다.', '{박물관,체험,아이와}'::text[], true, 'Hunini · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Aerospace_Museum_20140606-01.JPG'),
  ('sample', 'S028', '에코랜드 테마파크', '관광지', '동부', '제주특별자치도 제주시 조천읍', 33.4567, 126.668, '/photos/S028.jpg', '작은 기차를 타고 곶자왈 숲과 호수를 도는 테마파크입니다. 역마다 내려 산책할 수 있어 가족 여행에 맞습니다.', '작은 기차를 타고 곶자왈 숲과 호수를 도는 테마파크입니다.', '{숲,체험,아이와}'::text[], false, 'Christian Bolz · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Ecoland.jpg'),
  ('sample', 'S029', '휴애리 자연생활공원', '관광지', '서귀포시', '제주특별자치도 서귀포시 남원읍', 33.3083, 126.6344, '/photos/S029.jpg', '매화, 수국, 핑크뮬리 등 계절 꽃 축제가 열리는 공원입니다. 동물 먹이 주기 체험도 있어 아이와 가기 좋습니다.', '매화, 수국, 핑크뮬리 등 계절 꽃 축제가 열리는 공원입니다.', '{체험,아이와,사진}'::text[], false, '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/91/4066991_image2_1.jpg'),
  ('sample', 'S030', '한림공원', '관광지', '서부', '제주특별자치도 제주시 한림읍', 33.3893, 126.2393, '/photos/S030.jpg', '야자수길, 용암동굴, 식물원이 한곳에 모인 공원입니다. 길이 평탄해 천천히 둘러보기 좋습니다.', '야자수길, 용암동굴, 식물원이 한곳에 모인 공원입니다.', '{}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Hallim_Park_21.jpg'),
  ('sample', 'S031', '대포 주상절리대', '관광지', '서귀포시', '제주특별자치도 서귀포시 중문동', 33.2378, 126.425, '/photos/S031.jpg', '육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다. 전망대에서 파도가 기둥에 부딪히는 모습을 볼 수 있습니다.', '육각형 돌기둥이 병풍처럼 늘어선 해안 절벽입니다.', '{바다,사진}'::text[], false, 'Bernard Gagnon · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg'),
  ('sample', 'S032', '용두암', '관광지', '제주시', '제주특별자치도 제주시 용담이동', 33.5161, 126.5119, '/photos/S032.jpg', '용이 머리를 든 모양의 바위입니다. 공항에서 가까워 여행 첫날이나 마지막 날 잠깐 들르기 좋습니다.', '용이 머리를 든 모양의 바위입니다.', '{}'::text[], false, 'Bohao Zhao · CC BY 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:%EC%A0%9C%EC%A3%BC_%ED%95%B4%EC%95%88_Yongduam_Rock_-_panoramio.jpg'),
  ('sample', 'S033', '이호테우해수욕장', '관광지', '제주시', '제주특별자치도 제주시 이호일동', 33.498, 126.453, '/photos/S033.jpg', '빨간색과 흰색 말 모양 등대로 알려진 해변입니다. 해 질 무렵 노을 사진을 찍으러 많이 찾습니다.', '빨간색과 흰색 말 모양 등대로 알려진 해변입니다.', '{바다,사진}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg'),
  ('sample', 'S034', '송악산 둘레길', '관광지', '서부', '제주특별자치도 서귀포시 대정읍', 33.1996, 126.2905, '/photos/S034.jpg', '바다 절벽을 따라 한 바퀴 도는 둘레길입니다. 가파르지 않고 마라도와 산방산이 보이는 풍경이 이어집니다.', '바다 절벽을 따라 한 바퀴 도는 둘레길입니다.', '{바다,오름}'::text[], false, 'Lcarrion88 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Songaksan.jpg'),
  ('sample', 'S035', '금오름', '관광지', '서부', '제주특별자치도 제주시 한림읍', 33.3545, 126.3057, '/photos/S035.jpg', '정상 분화구에 작은 물웅덩이가 있는 오름입니다. 20분쯤 오르면 서쪽 바다로 지는 노을을 볼 수 있습니다.', '정상 분화구에 작은 물웅덩이가 있는 오름입니다.', '{오름,사진}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Geum_Oreum_07.jpg'),
  ('sample', 'S036', '아부오름', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.435, 126.776, '/photos/S036.jpg', '5분이면 오르는 낮은 오름입니다. 둥근 분화구 둘레를 한 바퀴 걸을 수 있어 오름 입문 코스로 좋습니다.', '5분이면 오르는 낮은 오름입니다.', '{오름}'::text[], false, 'Rastignac9 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:제주도_아부오름1.jpg'),
  ('sample', 'S037', '스누피가든', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.444, 126.778, '/photos/S037.jpg', '만화 캐릭터를 주제로 꾸민 실내 전시관과 야외 정원입니다. 사진 찍을 곳이 많아 아이와 연인 모두 즐겨 찾습니다.', '만화 캐릭터를 주제로 꾸민 실내 전시관과 야외 정원입니다.', '{박물관,아이와,사진}'::text[], true, '한국관광공사 · 공공누리 제3유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/77/3354377_image2_1.jpg'),
  ('sample', 'S038', '김녕미로공원', '관광지', '동부', '제주특별자치도 제주시 구좌읍', 33.536, 126.772, '/photos/S038.jpg', '나무 울타리로 만든 미로를 빠져나오는 체험 공원입니다. 가족이 함께 길을 찾으며 즐기기 좋습니다.', '나무 울타리로 만든 미로를 빠져나오는 체험 공원입니다.', '{체험,아이와}'::text[], false, '골뱅이 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Gimnyeong_Maze_Park,_Jeju_(%EC%A0%9C%EC%A3%BC_%EA%B9%80%EB%85%95%EB%AF%B8%EB%A1%9C%EA%B3%B5%EC%9B%90)_-_panoramio.jpg'),
  ('sample', 'S039', '제주돌문화공원', '관광지', '동부', '제주특별자치도 제주시 조천읍', 33.45, 126.66, '/photos/S039.jpg', '제주의 돌과 설화를 주제로 한 넓은 공원과 박물관입니다. 돌하르방과 전통 초가를 보며 제주의 역사를 느낍니다.', '제주의 돌과 설화를 주제로 한 넓은 공원과 박물관입니다.', '{박물관,역사}'::text[], false, 'Bernard Gagnon · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Stone_Park_11.jpg'),
  ('sample', 'S040', '이중섭미술관', '문화시설', '서귀포시', '제주특별자치도 서귀포시 서귀동', 33.246, 126.565, '/photos/S040.jpg', '화가 이중섭이 머물던 집 옆에 세운 미술관입니다. 미술관 앞 이중섭거리에는 공방과 카페가 이어집니다.', '화가 이중섭이 머물던 집 옆에 세운 미술관입니다.', '{박물관,카페}'::text[], true, 'Tool79 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:이중섭_박물관_근처_나무.jpg'),
  ('sample', 'S041', '천제연폭포', '관광지', '서귀포시', '제주특별자치도 서귀포시 중문동', 33.252, 126.418, '/photos/S041.jpg', '세 단으로 떨어지는 폭포와 선임교 다리가 있는 곳입니다. 계단이 많은 편이니 편한 신발이 좋습니다.', '세 단으로 떨어지는 폭포와 선임교 다리가 있는 곳입니다.', '{폭포}'::text[], false, 'Abasaa · Public domain · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall_02.JPG'),
  ('sample', 'S042', '여미지식물원', '관광지', '서귀포시', '제주특별자치도 서귀포시 색달동', 33.252, 126.413, '/photos/S042.jpg', '큰 유리 온실 안에 열대 식물과 선인장 정원이 있는 식물원입니다. 온실은 실내라서 비 오는 날에도 둘러볼 수 있습니다.', '큰 유리 온실 안에 열대 식물과 선인장 정원이 있는 식물원입니다.', '{}'::text[], true, 'WSTAY.com · CC BY 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Yeomiji.jpg'),
  ('sample', 'S043', '제주4·3평화공원', '관광지', '제주시', '제주특별자치도 제주시 봉개동', 33.451, 126.618, '/photos/S043.jpg', '제주 4·3의 역사를 기억하는 공원과 기념관입니다. 전시관에서 제주의 근현대 역사를 차분히 살펴볼 수 있습니다.', '제주 4·3의 역사를 기억하는 공원과 기념관입니다.', '{박물관,역사}'::text[], true, 'GtDX8NNO3Efn2oF6q0s3 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_4.3_Peace_Park_-_Memorial_Hall.jpg'),
  ('sample', 'S044', '절물자연휴양림', '관광지', '제주시', '제주특별자치도 제주시 봉개동', 33.439, 126.629, '/photos/S044.jpg', '삼나무 숲 사이로 데크 길이 놓인 휴양림입니다. 휠체어와 유모차도 다닐 수 있는 평탄한 길이 있습니다.', '삼나무 숲 사이로 데크 길이 놓인 휴양림입니다.', '{숲}'::text[], false, '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/58/4138058_image2_1.jpg'),
  ('sample', 'S045', '한담해안산책로', '관광지', '서부', '제주특별자치도 제주시 애월읍', 33.46, 126.31, '/photos/S045.jpg', '애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다. 주변 카페에서 바다를 보며 쉬어 가기 좋습니다.', '애월 바다를 바로 옆에 두고 걷는 해안 산책로입니다.', '{바다,카페}'::text[], false, 'Jeju Olle Foundation · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Olle_Route_15-B.jpg'),
  ('sample', 'S046', '곽지해수욕장', '관광지', '서부', '제주특별자치도 제주시 애월읍', 33.451, 126.305, '/photos/S046.jpg', '넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다. 서쪽 해안도로 드라이브 중에 들르기 좋습니다.', '넓은 모래밭과 차가운 용천수 노천탕이 있는 해변입니다.', '{바다,드라이브}'::text[], false, 'Jeong seolah · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg'),
  ('sample', 'S047', '성읍민속마을', '관광지', '동부', '제주특별자치도 서귀포시 표선면', 33.387, 126.8, '/photos/S047.jpg', '지금도 사람이 사는 옛 마을입니다. 초가와 돌담, 성곽을 따라 걸으며 제주의 전통 생활과 역사를 봅니다.', '지금도 사람이 사는 옛 마을입니다.', '{역사}'::text[], false, 'Trainholic · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seongeup_Historic_Village.jpg'),
  ('sample', 'S048', '표선해수욕장', '관광지', '동부', '제주특별자치도 서귀포시 표선면', 33.327, 126.838, '/photos/S048.jpg', '썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다. 물이 얕고 잔잔해 아이와 물놀이하기 좋습니다.', '썰물 때 둥글고 넓은 모래밭이 드러나는 해변입니다.', '{바다,아이와}'::text[], false, 'Jocelyndurrey This photo was taken with LG G3 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg'),
  ('sample', 'S049', '외돌개', '관광지', '서귀포시', '제주특별자치도 서귀포시 서홍동', 33.24, 126.545, '/photos/S049.jpg', '바다 한가운데 홀로 선 바위기둥입니다. 올레길 해안 산책로를 따라 걸으며 절벽과 바다 풍경을 봅니다.', '바다 한가운데 홀로 선 바위기둥입니다.', '{바다}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Oedolgae_2026_02.jpg'),
  ('sample', 'S050', '중문색달해수욕장', '관광지', '서귀포시', '제주특별자치도 서귀포시 색달동', 33.244, 126.411, '/photos/S050.jpg', '여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다. 중문 관광단지와 가까워 함께 둘러보기 좋습니다.', '여러 색 모래와 높은 파도로 서핑하는 사람이 많은 해변입니다.', '{바다}'::text[], false, 'Jisoo-U · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg'),
  ('sample', 'S051', '제주현대미술관', '문화시설', '서부', '제주특별자치도 제주시 한경면', 33.339, 126.266, '/photos/S051.jpg', '저지문화예술인마을 안에 있는 미술관입니다. 전시를 본 뒤 마을의 갤러리와 작업실을 산책하듯 둘러봅니다.', '저지문화예술인마을 안에 있는 미술관입니다.', '{박물관}'::text[], true, 'PODO Museum (photo provided by internal archive) · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:PODO_Museum_Front_View_2025.jpg'),
  ('sample', 'S052', '수월봉', '관광지', '서부', '제주특별자치도 제주시 한경면', 33.295, 126.163, '/photos/S052.jpg', '제주 서쪽 끝의 낮은 봉우리입니다. 화산재가 쌓인 절벽 지층과 차귀도로 지는 노을을 볼 수 있습니다.', '제주 서쪽 끝의 낮은 봉우리입니다.', '{오름,사진}'::text[], false, 'Sohyeon Bak · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Suwol_Peak_Geo_Park_3.jpg'),
  ('sample', 'S053', '마라도', '관광지', '서부', '제주특별자치도 서귀포시 대정읍', 33.118, 126.267, '/photos/S053.jpg', '우리나라 가장 남쪽의 작은 섬입니다. 배로 들어가 한 시간쯤이면 섬 둘레를 한 바퀴 걸을 수 있습니다.', '우리나라 가장 남쪽의 작은 섬입니다.', '{바다}'::text[], false, 'https://www.flickr.com/photos/87306261@N00/ · CC BY-SA 2.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Marado_Buildings.jpg'),
  ('sample', 'S054', '테디베어뮤지엄', '문화시설', '서귀포시', '제주특별자치도 서귀포시 색달동', 33.25, 126.412, '/photos/S054.jpg', '곰 인형으로 세계 명소와 역사 장면을 꾸민 실내 전시관입니다. 아이와 함께 가볍게 둘러보기 좋습니다.', '곰 인형으로 세계 명소와 역사 장면을 꾸민 실내 전시관입니다.', '{박물관,역사,아이와}'::text[], true, 'amanderson2 · CC BY 2.0 · Flickr', 'https://www.flickr.com/photos/amanderson/14865542879/'),
  ('sample', 'S055', '제주도립미술관', '문화시설', '제주시', '제주특별자치도 제주시 연동', 33.452, 126.489, '/photos/S055.jpg', '물에 비친 건물이 인상적인 미술관입니다. 제주 작가와 국내외 현대 미술 전시를 조용히 감상할 수 있습니다.', '물에 비친 건물이 인상적인 미술관입니다.', '{박물관}'::text[], true, 'Kim MyoungSung(funcrush28) · CC BY 2.0 · Flickr', 'https://www.flickr.com/photos/funcrush/6687789691/'),
  ('sample', 'S056', '삼성혈', '관광지', '제주시', '제주특별자치도 제주시 이도일동', 33.504, 126.529, '/photos/S056.jpg', '탐라를 세운 세 신인이 솟아났다는 전설이 전해지는 유적입니다. 오래된 나무 숲이 있어 도심 속 산책에도 좋습니다.', '탐라를 세운 세 신인이 솟아났다는 전설이 전해지는 유적입니다.', '{숲,역사}'::text[], false, 'Abasaa · Public domain · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Samseonghyeol_03.JPG'),
  ('sample', 'S057', '제주목 관아', '관광지', '제주시', '제주특별자치도 제주시 삼도이동', 33.5134, 126.5216, '/photos/S057.jpg', '조선 시대 제주를 다스리던 관청 유적입니다. 관덕정과 함께 둘러보며 제주의 옛 역사를 알 수 있습니다.', '조선 시대 제주를 다스리던 관청 유적입니다.', '{역사}'::text[], false, 'Thddbwnd · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Gwandeokjeong_Pavilion_2.JPG'),
  ('sample', 'S058', '도두봉', '관광지', '제주시', '제주특별자치도 제주시 도두일동', 33.508, 126.469, '/photos/S058.jpg', '공항 옆 바닷가에 있는 낮은 오름입니다. 10분이면 올라 비행기가 뜨고 내리는 모습과 바다 전망을 볼 수 있습니다.', '공항 옆 바닷가에 있는 낮은 오름입니다.', '{바다,오름,사진}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Dodubong_05.jpg'),
  ('sample', 'S059', '흑돼지거리', '음식점', '제주시', '제주특별자치도 제주시 건입동', 33.514, 126.527, '/photos/S059.jpg', '제주 흑돼지 구이 식당이 모여 있는 거리입니다. 동문시장과 가까워 시장 구경 뒤 저녁 식사 장소로 많이 찾습니다.', '제주 흑돼지 구이 식당이 모여 있는 거리입니다.', '{}'::text[], false, 'eommina · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Korean_BBQ.jpg'),
  ('sample', 'S060', '국수문화거리', '음식점', '제주시', '제주특별자치도 제주시 일도이동', 33.5045, 126.533, '/photos/S060.jpg', '제주 고기국수 식당이 모여 있는 거리입니다. 돼지 뼈 육수에 수육을 올린 고기국수를 맛볼 수 있습니다.', '제주 고기국수 식당이 모여 있는 거리입니다.', '{}'::text[], false, 'Seefooddiet · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Gogi-guksu_2024.jpg'),
  ('sample', 'S061', '아랑조을거리', '음식점', '서귀포시', '제주특별자치도 서귀포시 천지동', 33.248, 126.56, '/photos/S061.jpg', '서귀포 시내의 음식 특화 거리입니다. 해산물, 흑돼지, 향토 음식 식당이 골목마다 모여 있습니다.', '서귀포 시내의 음식 특화 거리입니다.', '{}'::text[], false, 'Seefooddiet · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_01.jpg'),
  ('sample', 'S062', '모슬포항 방어거리', '음식점', '서부', '제주특별자치도 서귀포시 대정읍', 33.217, 126.251, '/photos/S062.jpg', '겨울 방어회로 유명한 항구 식당가입니다. 송악산과 마라도 여객선 터미널이 가까워 함께 들르기 좋습니다.', '겨울 방어회로 유명한 항구 식당가입니다.', '{바다}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Moseulpo_Port_02.jpg'),
  ('sample', 'S063', '세화해변 카페거리', '음식점', '동부', '제주특별자치도 제주시 구좌읍', 33.525, 126.858, '/photos/S063.jpg', '세화 바다를 따라 작은 카페와 식당이 늘어선 거리입니다. 오일장이 서는 날에는 해변 장터도 구경할 수 있습니다.', '세화 바다를 따라 작은 카페와 식당이 늘어선 거리입니다.', '{바다,카페,시장}'::text[], false, 'Bohyunlee · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:%EC%84%B8%ED%99%94%ED%95%B4%EC%88%98%EC%9A%95%EC%9E%A52.JPG'),
  ('sample', 'S064', '제주들불축제', '축제', '서부', '제주특별자치도 제주시 애월읍', 33.3663, 126.357, '/photos/S064.jpg', '새별오름에서 봄에 열리는 축제입니다. 옛 목축 문화에서 비롯된 행사로 공연과 체험 마당이 함께 열립니다.', '새별오름에서 봄에 열리는 축제입니다.', '{오름,체험}'::text[], false, 'Grapesurgeon · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_01.jpg'),
  ('sample', 'S065', '성산일출축제', '축제', '동부', '제주특별자치도 서귀포시 성산읍', 33.459, 126.94, '/photos/S065.jpg', '해마다 연말과 새해 첫날 성산일출봉 일대에서 열리는 축제입니다. 새해 첫 일출을 함께 맞이합니다.', '해마다 연말과 새해 첫날 성산일출봉 일대에서 열리는 축제입니다.', '{오름,사진}'::text[], false, 'Sukkim1996 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sunrise_with_Seongsan_Ilchulbong.jpg'),
  ('sample', 'S066', '서귀포유채꽃축제', '축제', '동부', '제주특별자치도 서귀포시 표선면', 33.354, 126.734, '/photos/S066.jpg', '봄에 가시리 녹산로 일대에서 열리는 축제입니다. 유채꽃과 벚꽃이 함께 피는 길을 걷거나 드라이브합니다.', '봄에 가시리 녹산로 일대에서 열리는 축제입니다.', '{사진,드라이브}'::text[], false, 'Joycekim77 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Canola_Flowers_Jeju_Island-_%EC%A0%9C%EC%A3%BC%EB%8F%84_%EC%9C%A0%EC%B1%84%EA%BD%83.jpg'),
  ('sample', 'S067', '제주레일바이크', '레포츠', '동부', '제주특별자치도 제주시 구좌읍', 33.447, 126.82, '/photos/S067.jpg', '오름과 목장 사이 철길을 레일바이크로 한 바퀴 도는 체험입니다. 전동 방식이라 힘들이지 않고 탈 수 있습니다.', '오름과 목장 사이 철길을 레일바이크로 한 바퀴 도는 체험입니다.', '{오름,체험}'::text[], false, 'ProjectManhattan · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Rail_Bike.jpg'),
  ('sample', 'S068', '9.81파크', '레포츠', '서부', '제주특별자치도 제주시 애월읍', 33.39, 126.366, '/photos/S068.jpg', '경사로를 중력으로 내려오는 카트 레이싱 테마파크입니다. 실내 게임 시설도 있어 친구들과 즐기기 좋습니다.', '경사로를 중력으로 내려오는 카트 레이싱 테마파크입니다.', '{체험}'::text[], true, 'Parksa9489 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:9.81파크_제주_링고_운행_중.jpg')
on conflict (source, source_id) do update set title=excluded.title, category=excluded.category, area=excluded.area, address=excluded.address, lat=excluded.lat, lng=excluded.lng, image_url=excluded.image_url, overview=excluded.overview, one_liner=excluded.one_liner, theme_tags=excluded.theme_tags, indoor=excluded.indoor, image_credit=excluded.image_credit, image_source_url=excluded.image_source_url, updated_at=now();

-- 004_foreigner_spots_zh.sql — 외국인 명소에 중국어(간체) 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 영어만으로는 중국어권 여행자가 읽기 어려워, 이름과 한 줄 소개를 중국어로도 둡니다.
-- 기본값을 '' 로 두어, 아직 번역이 없는 줄이 있어도 서버가 깨지지 않게 합니다.

alter table public.foreigner_spots add column if not exists zh       text not null default '';  -- 중국어 이름
alter table public.foreigner_spots add column if not exists blurb_zh text not null default '';  -- 중국어 한 줄 소개

-- 005_foreigner_spots_ja.sql — 외국인 명소에 일본어 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 004 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 웹의 언어별 화면(English · 中文 · 日本語)에서 명소 이름과 한 줄 소개를 그 언어로 보여 주려고 둡니다.
-- 2025년 제주 외국인 관광객 3위가 일본(3.7%)이라 영어 · 중국어 다음으로 더했습니다.

alter table public.foreigner_spots add column if not exists ja       text not null default '';  -- 일본어 이름
alter table public.foreigner_spots add column if not exists blurb_ja text not null default '';  -- 일본어 한 줄 소개

-- 006_foreigner_spots_zht.sql — 외국인 명소에 중국어(번체) 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 005 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 004 의 zh 는 중국 본토가 쓰는 간체입니다. 2025년 제주 외국인 관광객 2위 대만(10.4%)과 홍콩은 번체를 써서 따로 둡니다.
-- (zht = 中文 traditional. 웹 주소도 /foreigner/zht)

alter table public.foreigner_spots add column if not exists zht       text not null default '';  -- 중국어(번체) 이름
alter table public.foreigner_spots add column if not exists blurb_zht text not null default '';  -- 중국어(번체) 한 줄 소개

-- 외국인 여행자용 명소 20곳 ------------------------------------------------
-- seed_foreigner_spots.sql — 외국인 여행자용 명소 샘플 20곳
-- 003 ~ 006 다음에 실행합니다. 여러 번 실행해도 같은 20곳만 남습니다(slug 가 같으면 덮어씀).
--
-- 주제에 맞는 공공데이터(한국관광공사 영문 관광정보 서비스 EngService2)는 키가 없어 아직 받지 못해,
-- 그 모양을 본떠 만든 샘플입니다. 이름 · 권역 · 좌표는 실제 장소 기준 대략값,
-- free · indoor · stay_minutes · english_sign 은 수업용 더미 값입니다.
-- 사진은 모두 위키미디어 공용의 CC0 · 퍼블릭 도메인 사진입니다(docs/photo-credits.md).
-- 원본: web/src/lib/foreignerSpots.ts (그 파일에서 만들어 냈습니다)

insert into public.foreigner_spots
  (slug, ko, roman, en, zh, ja, zht, area, kind, address, lat, lng, map_query, blurb_en, blurb_zh, blurb_ja, blurb_zht, tip_ko, free, indoor, stay_minutes, english_sign, image_url, image_credit, image_source_url)
values
  ('seongsan', '성산일출봉', 'Seongsan Ilchulbong', 'Seongsan Sunrise Peak', '城山日出峰', '城山日出峰', '城山日出峰', '동부', '오름·산', '서귀포시 성산읍 성산리', 33.4581, 126.9426, '성산일출봉', 'A volcanic crater rising from the sea. About 30 minutes of stairs to the top.', '从海上升起的火山口，登顶要爬约30分钟的台阶。', '海からそびえる火山の噴火口。頂上までは階段で約30分です。', '從海上升起的火山口，登頂要爬約30分鐘的階梯。', '해 뜨기 한 시간 전에 출발하세요. 정상까지 계단이 이어져요.', false, false, 90, true, '/foreigner-spots/seongsan.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_01.jpg'),
  ('hallasan', '한라산', 'Hallasan', 'Hallasan Mountain', '汉拏山', '漢拏山', '漢拏山', '서귀포시', '오름·산', '제주시 · 서귀포시 경계', 33.3617, 126.5292, '한라산국립공원', 'South Korea''s highest peak. Some trails need an online reservation.', '韩国最高峰，部分登山路线需要提前网上预约。', '韓国の最高峰。一部の登山コースはオンライン予約が必要です。', '韓國最高峰，部分登山路線需要事先上網預約。', '정상 코스는 미리 예약해야 해요. 겨울에는 아이젠을 챙기세요.', true, false, 480, true, '/foreigner-spots/hallasan.jpg', '작자 미상 · Public domain', 'https://commons.wikimedia.org/wiki/File:Hallasan_2.jpg'),
  ('udo', '우도', 'Udo', 'Udo Island', '牛岛', '牛島', '牛島', '동부', '바다', '제주시 우도면', 33.5064, 126.9536, '우도', 'A small island 15 minutes by ferry. Rent an e-bike and ride around the coast.', '坐渡轮约15分钟的小岛，可以租电动自行车沿海岸环岛。', 'フェリーで約15分の小さな島。電動自転車を借りて海沿いを一周できます。', '搭渡輪約15分鐘的小島，可以租電動自行車沿著海岸環島。', '성산항에서 배를 타요. 바람이 세면 배가 쉬는 날이 있어요.', false, false, 240, false, '/foreigner-spots/udo.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Udo_Island_01.JPG'),
  ('hamdeok', '함덕해수욕장', 'Hamdeok Haesuyokjang', 'Hamdeok Beach', '咸德海水浴场', '咸徳海水浴場', '咸德海水浴場', '동부', '바다', '제주시 조천읍 함덕리', 33.5432, 126.6697, '함덕해수욕장', 'Shallow emerald water close to Jeju City. Easy to reach by bus.', '离济州市很近的浅水翡翠色海滩，坐公交车就能到。', '済州市から近い、遠浅でエメラルド色の海。バスで簡単に行けます。', '離濟州市很近的淺水翡翠色海灘，搭公車就能到。', '공항에서 버스로 40분쯤이에요. 해변 옆 서우봉에 오르면 바다가 한눈에 보여요.', true, false, 90, false, '/foreigner-spots/hamdeok.jpg', 'Hong Da Hyeon · CC0', 'https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg'),
  ('cheonjiyeon', '천지연폭포', 'Cheonjiyeon Pokpo', 'Cheonjiyeon Waterfall', '天地渊瀑布', '天地淵瀑布', '天地淵瀑布', '서귀포시', '폭포', '서귀포시 천지동', 33.247, 126.5544, '천지연폭포', 'A flat, easy walk to a waterfall. Lit up in the evening.', '沿平坦好走的小路就能到达的瀑布，晚上有灯光。', '平らで歩きやすい道の先にある滝。夜はライトアップされます。', '沿著平坦好走的小路就能抵達的瀑布，晚上會點燈。', '주차장에서 평평한 길로 걸어갈 수 있어요. 저녁에는 불이 켜져요.', false, false, 40, true, '/foreigner-spots/cheonjiyeon.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Cheonjiyeon_Waterfall.JPG'),
  ('jeongbang', '정방폭포', 'Jeongbang Pokpo', 'Jeongbang Waterfall', '正房瀑布', '正房瀑布', '正房瀑布', '서귀포시', '폭포', '서귀포시 동홍동', 33.2448, 126.5715, '정방폭포', 'A waterfall that drops straight into the sea.', '直接落入大海的瀑布。', '海へ直接流れ落ちる滝です。', '直接落入大海的瀑布。', '바다로 바로 떨어지는 폭포예요. 바위가 미끄러우니 운동화를 신으세요.', false, false, 30, true, '/foreigner-spots/jeongbang.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG'),
  ('jusangjeolli', '대포 주상절리대', 'Daepo Jusangjeolli', 'Jusangjeolli Cliff', '大浦柱状节理带', '大浦柱状節理帯', '大浦柱狀節理帶', '서귀포시', '바다', '서귀포시 중문동', 33.2379, 126.4254, '대포주상절리', 'Hexagonal lava columns along the coast, like giant stone pencils.', '海岸边的六角形熔岩石柱，像一支支巨大的石头铅笔。', '海岸に並ぶ六角形の溶岩の柱。巨大な石の鉛筆のようです。', '海岸邊的六角形熔岩石柱，像一支支巨大的石頭鉛筆。', '중문 관광단지 바로 옆이에요. 파도가 센 날 더 멋있어요.', false, false, 30, true, '/foreigner-spots/jusangjeolli.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg'),
  ('sanbangsan', '산방산', 'Sanbangsan', 'Sanbangsan Mountain', '山房山', '山房山', '山房山', '서부', '오름·산', '서귀포시 안덕면 사계리', 33.2384, 126.3133, '산방산', 'A bell-shaped mountain with a small cave temple halfway up.', '钟形的山，半山腰有一座小小的石窟寺。', '釣り鐘の形をした山。中腹に小さな洞窟のお寺があります。', '鐘形的山，半山腰有一座小小的石窟寺。', '용머리해안과 붙어 있어 함께 돌기 좋아요. 봄에는 유채꽃이 피어요.', false, false, 60, false, '/foreigner-spots/sanbangsan.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Sanbangsan_Mountain_01.jpg'),
  ('yongduam', '용두암', 'Yongduam', 'Dragon Head Rock', '龙头岩', '龍頭岩', '龍頭岩', '제주시', '바다', '제주시 용담이동', 33.5162, 126.512, '용두암', 'A lava rock shaped like a dragon''s head, 10 minutes from the airport.', '形状像龙头的熔岩，离机场约10分钟。', '竜の頭の形をした溶岩。空港から約10分です。', '形狀像龍頭的熔岩，離機場約10分鐘。', '공항에서 가까워 첫날이나 마지막 날 잠깐 들르기 좋아요.', true, false, 20, true, '/foreigner-spots/yongduam.jpg', 'Jeong seolah · CC0', 'https://commons.wikimedia.org/wiki/File:Yongduam_in_jeju.jpg'),
  ('bijarim', '비자림', 'Bijarim', 'Bijarim Nutmeg Forest', '榧子林', '榧子林', '榧子林', '동부', '숲', '제주시 구좌읍 평대리', 33.4908, 126.8104, '비자림', 'A quiet forest of old nutmeg trees with a soft red-gravel path.', '古老榧树组成的安静森林，铺着松软的红色火山石小路。', '古いカヤの木が茂る静かな森。赤い火山石のやわらかい小道が続きます。', '古老榧樹組成的安靜森林，鋪著鬆軟的紅色火山石小路。', '그늘이 많아 한여름에도 걷기 좋아요. 한 바퀴 한 시간쯤 걸려요.', false, false, 60, false, '/foreigner-spots/bijarim.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Bijarim_Forest,_Jeju_-_Bijarim2495.jpg'),
  ('dongmun', '동문재래시장', 'Dongmun Jaerae Sijang', 'Dongmun Traditional Market', '东门传统市场', '東門在来市場', '東門傳統市場', '제주시', '시장', '제주시 이도1동', 33.5124, 126.5281, '제주 동문재래시장', 'Tangerines, street food and a night market under one roof.', '橘子、小吃和夜市都在同一个屋顶下。', 'みかん、屋台グルメ、ナイトマーケットがひとつ屋根の下に。', '橘子、小吃和夜市都在同一個屋頂下。', '감귤과 먹거리가 가득해요. 손으로 가리켜 주문해도 괜찮아요.', true, true, 60, false, '/foreigner-spots/dongmun.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Dongmun_Market_01.JPG'),
  ('stonepark', '제주돌문화공원', 'Jeju Dolmunhwa Gongwon', 'Jeju Stone Park', '济州石文化公园', '済州石文化公園', '濟州石文化公園', '동부', '문화', '제주시 조천읍 교래리', 33.4446, 126.6612, '제주돌문화공원', 'Hundreds of ''dol hareubang'' stone grandfathers and the island''s creation myth.', '数百座“石头爷爷”石像和济州岛的创世神话。', '数百体の「トルハルバン（石のおじいさん）」と済州島の創世神話。', '數百座「石頭爺爺」石像和濟州島的創世神話。', '돌하르방이 가득한 넓은 공원이에요. 전시관은 실내라 비 오는 날도 좋아요.', false, true, 90, true, '/foreigner-spots/stonepark.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Dol_Hareubangs_in_Jeju_Stone_Park_01.jpg'),
  ('cheonjeyeon', '천제연폭포', 'Cheonjeyeon Pokpo', 'Cheonjeyeon Waterfall', '天帝渊瀑布', '天帝淵瀑布', '天帝淵瀑布', '서귀포시', '폭포', '서귀포시 중문동', 33.2524, 126.4185, '천제연폭포', 'Three-tier waterfalls and an arched bridge in the Jungmun resort area.', '中文旅游区里的三段瀑布和拱桥。', '中文リゾートにある三段の滝とアーチ橋。', '中文觀光園區裡的三段瀑布和拱橋。', '폭포가 세 단으로 이어져요. 계단이 많으니 편한 신발을 신으세요.', false, false, 50, true, '/foreigner-spots/cheonjeyeon.jpg', 'lumoplank · CC0', 'https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall,_Jeju_-_Cheonjeyeon2548.jpg'),
  ('gwakji', '곽지해수욕장', 'Gwakji Haesuyokjang', 'Gwakji Beach', '郭支海水浴场', '郭支海水浴場', '郭支海水浴場', '서부', '바다', '제주시 애월읍 곽지리', 33.4505, 126.305, '곽지해수욕장', 'A wide white-sand beach on the west coast, famous for sunsets.', '西海岸宽阔的白沙海滩，以日落闻名。', '西海岸の広い白い砂浜。夕日の美しさで有名です。', '西海岸寬闊的白沙海灘，以夕陽聞名。', '해 질 녘에 가면 노을이 예뻐요. 근처에 카페가 많아요.', true, false, 60, false, '/foreigner-spots/gwakji.jpg', 'Jeong seolah · CC0', 'https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg'),
  ('samseonghyeol', '삼성혈', 'Samseonghyeol', 'Samseonghyeol Shrine', '三姓穴', '三姓穴', '三姓穴', '제주시', '역사', '제주시 이도1동', 33.5045, 126.5299, '삼성혈', 'Three holes where, legend says, the first people of Jeju came from the ground.', '传说中济州最早的人类从这三个洞穴里走出来。', '済州の最初の人々が地面から現れたと伝わる三つの穴。', '傳說中濟州最早的人類從這三個洞穴裡走出來。', '제주 탄생 신화가 깃든 곳이에요. 영어 안내 영상이 있어요.', false, false, 40, true, '/foreigner-spots/samseonghyeol.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Samseonghyeol_01.JPG'),
  ('gwandeokjeong', '관덕정', 'Gwandeokjeong', 'Gwandeokjeong Pavilion', '观德亭', '観徳亭', '觀德亭', '제주시', '역사', '제주시 삼도2동', 33.5131, 126.5217, '관덕정', 'A 15th-century pavilion next to the old Jeju government office.', '济州牧官衙旁边一座15世纪的亭子。', '昔の済州の役所の隣にある15世紀の楼閣。', '濟州牧官衙旁一座15世紀的亭子。', '제주목 관아와 붙어 있어요. 동문시장에서 걸어서 15분이에요.', true, false, 30, true, '/foreigner-spots/gwandeokjeong.jpg', 'Abasaa · Public domain', 'https://commons.wikimedia.org/wiki/File:Gwandeokjeong_01.JPG'),
  ('yongmeori', '용머리해안', 'Yongmeori Haean', 'Yongmeori Coast', '龙头海岸', '龍頭海岸', '龍頭海岸', '서부', '바다', '서귀포시 안덕면 사계리', 33.2316, 126.3147, '용머리해안', 'Layered sandstone cliffs you can walk beside at low tide.', '退潮时可以沿着层层砂岩悬崖散步。', '干潮のときに、層になった砂岩の崖に沿って歩けます。', '退潮時可以沿著層層砂岩懸崖散步。', '물때와 파도에 따라 문을 닫는 날이 있어요. 가기 전에 꼭 확인하세요.', false, false, 50, false, '/foreigner-spots/yongmeori.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Yongmeori_Coast.jpg'),
  ('olle18', '제주올레 18코스', 'Jeju Olle 18 Koseu', 'Jeju Olle Trail Route 18', '济州偶来小路18路线', '済州オルレ18コース', '濟州偶來小路18路線', '제주시', '걷기', '제주시 원도심 ~ 조천', 33.5155, 126.539, '제주올레 18코스', 'A coastal walking trail. Follow the blue and orange ribbons.', '沿海步行道，跟着蓝色和橙色丝带走就不会迷路。', '海沿いの散策路。青とオレンジのリボンをたどって歩きます。', '沿海步道，跟著藍色和橘色緞帶走就不會迷路。', '파랑·주황 리본만 따라가면 길을 잃지 않아요. 일부 구간만 걸어도 좋아요.', true, false, 180, true, '/foreigner-spots/olle.jpg', 'Teddy0408 · Public domain', 'https://commons.wikimedia.org/wiki/File:Jeju_olle_road.JPG'),
  ('geomunoreum', '거문오름', 'Geomun Oreum', 'Geomunoreum Volcanic Cone', '拒文岳', '拒文オルム', '拒文岳', '동부', '오름·산', '제주시 조천읍 선흘리', 33.4547, 126.7192, '거문오름', 'A UNESCO volcanic cone visited on guided walks only.', '联合国教科文组织认定的火山锥，只能跟随讲解员参观。', 'ユネスコ世界自然遺産の火山。ガイド付きツアーでのみ入れます。', '聯合國教科文組織認定的火山錐，只能跟著解說員參觀。', '하루 입장 인원이 정해져 있어 미리 예약해야 해요. 안내원과 함께 걸어요.', false, false, 150, false, '/foreigner-spots/geomunoreum.jpg', '강동희 · Public domain', 'https://commons.wikimedia.org/wiki/File:Geomunoreum.jpg'),
  ('haenyeo', '제주해녀박물관', 'Jeju Haenyeo Bangmulgwan', 'Jeju Haenyeo Museum', '济州海女博物馆', '済州海女博物館', '濟州海女博物館', '동부', '문화', '제주시 구좌읍 하도리', 33.5229, 126.8622, '제주해녀박물관', 'The story of Jeju''s women free-divers, a UNESCO intangible heritage.', '济州女性潜水员“海女”的故事，联合国教科文组织非物质文化遗产。', '済州の女性素潜り漁師「海女」の物語。ユネスコ無形文化遺産です。', '濟州女性潛水員「海女」的故事，聯合國教科文組織非物質文化遺產。', '숨을 참고 바다에 들어가는 해녀 이야기를 볼 수 있어요. 실내 전시예요.', false, true, 60, true, '/foreigner-spots/haenyeo.jpg', 'Bernard Gagnon · CC0', 'https://commons.wikimedia.org/wiki/File:Statue_of_Haenyeo.jpg')
on conflict (slug) do update set
  ko = excluded.ko, roman = excluded.roman, en = excluded.en, zh = excluded.zh, ja = excluded.ja, zht = excluded.zht, area = excluded.area, kind = excluded.kind, address = excluded.address, lat = excluded.lat, lng = excluded.lng, map_query = excluded.map_query, blurb_en = excluded.blurb_en, blurb_zh = excluded.blurb_zh, blurb_ja = excluded.blurb_ja, blurb_zht = excluded.blurb_zht, tip_ko = excluded.tip_ko, free = excluded.free, indoor = excluded.indoor, stay_minutes = excluded.stay_minutes, english_sign = excluded.english_sign, image_url = excluded.image_url, image_credit = excluded.image_credit, image_source_url = excluded.image_source_url, updated_at = now();

-- 009_chat_usage.sql — 한국어 도우미 챗봇(/chat) 사용 기록
-- 계정마다 무료 3번(서버 키)을 세고, 1분에 6번 넘게 부르지 못하게 하려고 씁니다. (docs/api.md 의 POST /chat)
-- Supabase SQL Editor · Vercel Storage > Query 어디서나 그대로 붙여 넣고 실행합니다. (명령 하나 · 여러 번 실행해도 안전)
-- 실행 뒤 확인: select count(*) from public.chat_usage;  → 0 (처음)
do $chat$
begin
  -- 챗봇에 한 번 물을 때마다 서버가 한 줄씩 적습니다.
  -- 질문 · 답 · 본인 키는 적지 않습니다. "누가 · 언제 · 어떤 키로"만 적습니다.
  create table if not exists public.chat_usage (
    id          bigint generated always as identity primary key,
    user_id     uuid not null references auth.users (id) on delete cascade,  -- 계정을 지우면 기록도 지움
    key_source  text not null check (key_source in ('server', 'user')),      -- 서버 키(무료 횟수) / 본인 키
    created_at  timestamptz not null default now()
  );

  -- "이 사람이 서버 키로 몇 번" · "이 사람이 최근 1분에 몇 번"을 빨리 셉니다.
  create index if not exists chat_usage_user_idx on public.chat_usage (user_id, created_at desc);

  -- 화면은 이 표를 직접 읽지 못합니다. 서버(service_role)만 읽고 씁니다.
  alter table public.chat_usage enable row level security;
  revoke all on public.chat_usage from anon, authenticated;
  grant all on public.chat_usage to service_role;

  -- PostgREST(Supabase 의 API)가 새 표를 바로 알아보게 합니다.
  perform pg_notify('pgrst', 'reload schema');
end
$chat$;

-- 확인: spots 68, foreigner_spots 20 이 나오면 성공
select (select count(*) from public.spots) as spots, (select count(*) from public.foreigner_spots) as foreigner_spots;
