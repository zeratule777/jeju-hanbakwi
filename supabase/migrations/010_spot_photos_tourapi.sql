-- 010_spot_photos_tourapi.sql — 마지막 4곳을 TourAPI(한국관광공사) 사진으로 채웁니다 (2026-12-03)
-- 로컬:  docker compose -f dev/docker-compose.yml exec -T db psql -U postgres < supabase/migrations/010_spot_photos_tourapi.sql
-- 클라우드: Supabase SQL Editor 또는 Vercel Storage > Query 에 통째로 붙여 넣고 Run (명령이 하나라 두 곳 모두 됩니다)
-- 여러 번 실행해도 결과가 같습니다. 사진 파일은 api/static/photos/, 출처는 docs/photo-credits.md
-- 공공누리 제1유형은 출처만 밝히면 되고, 스누피가든(제3유형)은 출처 표시 + 변경 금지라 받은 파일을 고치지 않고 그대로 씁니다.
-- 이제 68곳 모두 사진이 있습니다.

update public.spots as s
set image_url = v.image_url, image_credit = v.image_credit, image_source_url = v.image_source_url
from (values
  ('S026', '/photos/S026.jpg', '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/18/3548818_image2_1.jpg'),
  ('S029', '/photos/S029.jpg', '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/91/4066991_image2_1.jpg'),
  ('S037', '/photos/S037.jpg', '한국관광공사 · 공공누리 제3유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/77/3354377_image2_1.jpg'),
  ('S044', '/photos/S044.jpg', '한국관광공사 · 공공누리 제1유형 · TourAPI', 'https://tong.visitkorea.or.kr/cms/resource/58/4138058_image2_1.jpg')
) as v(source_id, image_url, image_credit, image_source_url)
where s.source = 'sample' and s.source_id = v.source_id;
