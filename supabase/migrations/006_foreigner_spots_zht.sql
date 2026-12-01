-- 006_foreigner_spots_zht.sql — 외국인 명소에 중국어(번체) 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 005 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 004 의 zh 는 중국 본토가 쓰는 간체입니다. 2025년 제주 외국인 관광객 2위 대만(10.4%)과 홍콩은 번체를 써서 따로 둡니다.
-- (zht = 中文 traditional. 웹 주소도 /foreigner/zht)

alter table public.foreigner_spots add column if not exists zht       text not null default '';  -- 중국어(번체) 이름
alter table public.foreigner_spots add column if not exists blurb_zht text not null default '';  -- 중국어(번체) 한 줄 소개
