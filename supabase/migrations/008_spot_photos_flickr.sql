-- 008_spot_photos_flickr.sql — Flickr 의 자유 라이선스(CC BY 2.0) 사진으로 2곳을 더 채웁니다 (2026-12-03)
-- 로컬:  docker compose -f dev/docker-compose.yml exec -T db psql -U postgres < supabase/migrations/008_spot_photos_flickr.sql
-- 클라우드: Supabase SQL Editor 또는 Vercel Storage > Query 에 통째로 붙여 넣고 Run (명령이 하나라 두 곳 모두 됩니다)
-- 여러 번 실행해도 결과가 같습니다. 사진 파일은 api/static/photos/, 출처는 docs/photo-credits.md
-- 아직 사진이 없는 4곳(빛의 벙커 · 스누피가든 · 휴애리 · 절물자연휴양림)은 Wikimedia Commons · Openverse · Flickr 에서도
-- 자유 라이선스 사진을 찾지 못해 그대로 둡니다(화면은 대체 그림).

update public.spots as s
set image_url = v.image_url, image_credit = v.image_credit, image_source_url = v.image_source_url
from (values
  ('S054', '/photos/S054.jpg', 'amanderson2 · CC BY 2.0 · Flickr', 'https://www.flickr.com/photos/amanderson/14865542879/'),
  ('S055', '/photos/S055.jpg', 'Kim MyoungSung(funcrush28) · CC BY 2.0 · Flickr', 'https://www.flickr.com/photos/funcrush/6687789691/')
) as v(source_id, image_url, image_credit, image_source_url)
where s.source = 'sample' and s.source_id = v.source_id;
