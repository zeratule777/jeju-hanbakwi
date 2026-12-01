-- 004_foreigner_spots_zh.sql — 외국인 명소에 중국어(간체) 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 영어만으로는 중국어권 여행자가 읽기 어려워, 이름과 한 줄 소개를 중국어로도 둡니다.
-- 기본값을 '' 로 두어, 아직 번역이 없는 줄이 있어도 서버가 깨지지 않게 합니다.

alter table public.foreigner_spots add column if not exists zh       text not null default '';  -- 중국어 이름
alter table public.foreigner_spots add column if not exists blurb_zh text not null default '';  -- 중국어 한 줄 소개
