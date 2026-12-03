-- 007_spot_photos.sql — 사진이 없던 관광지 7곳에 사진을 넣습니다 (2026-12-03)
-- 로컬:  docker compose -f dev/docker-compose.yml exec -T db psql -U postgres < supabase/migrations/007_spot_photos.sql
-- 클라우드: Supabase SQL Editor 또는 Vercel Storage > Query 에 통째로 붙여 넣고 Run (명령이 하나라 두 곳 모두 됩니다)
-- 여러 번 실행해도 결과가 같습니다. 사진 파일은 api/static/photos/, 출처는 docs/photo-credits.md
-- 아직 사진이 없는 6곳(빛의 벙커 · 스누피가든 · 휴애리 · 절물자연휴양림 · 테디베어뮤지엄 · 제주도립미술관)은
-- 자유 라이선스 사진을 찾지 못해 그대로 둡니다(화면은 대체 그림).

update public.spots as s
set image_url = v.image_url, image_credit = v.image_credit, image_source_url = v.image_source_url
from (values
  ('S025', '/photos/S025.jpg', '김나롱 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:본태박물관.jpg'),
  ('S036', '/photos/S036.jpg', 'Rastignac9 · CC BY-SA 3.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:제주도_아부오름1.jpg'),
  -- 미술관 건물 사진이 없어 근처 나무로 대신
  ('S040', '/photos/S040.jpg', 'Tool79 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:이중섭_박물관_근처_나무.jpg'),
  ('S045', '/photos/S045.jpg', 'Jeju Olle Foundation · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Jeju_Olle_Route_15-B.jpg'),
  -- 거리 사진이 없어 돼지고기 구이로 대신
  ('S059', '/photos/S059.jpg', 'eommina · CC0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Korean_BBQ.jpg'),
  -- 거리 사진이 없어 근처 서귀포매일올레시장으로 대신
  ('S061', '/photos/S061.jpg', 'Seefooddiet · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_01.jpg'),
  ('S068', '/photos/S068.jpg', 'Parksa9489 · CC BY-SA 4.0 · Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:9.81파크_제주_링고_운행_중.jpg')
) as v(source_id, image_url, image_credit, image_source_url)
where s.source = 'sample' and s.source_id = v.source_id;
