-- 005_foreigner_spots_ja.sql — 외국인 명소에 일본어 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 004 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 웹의 언어별 화면(English · 中文 · 日本語)에서 명소 이름과 한 줄 소개를 그 언어로 보여 주려고 둡니다.
-- 2025년 제주 외국인 관광객 3위가 일본(3.7%)이라 영어 · 중국어 다음으로 더했습니다.

alter table public.foreigner_spots add column if not exists ja       text not null default '';  -- 일본어 이름
alter table public.foreigner_spots add column if not exists blurb_ja text not null default '';  -- 일본어 한 줄 소개
