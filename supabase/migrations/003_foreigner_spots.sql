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
