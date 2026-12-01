-- cloud_update_lang.sql — 이미 만든 클라우드 DB 에 언어 칸과 번역을 더합니다 (Supabase SQL Editor 용)
--   004 중국어(간체) · 005 일본어 · 006 중국어(번체) + 명소 20곳 번역
-- Supabase 대시보드 > SQL Editor > New query 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- (Vercel 의 Storage > Query 화면은 명령을 하나만 받으므로 그때는 cloud_update_lang_one_statement.sql 을 씁니다)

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

-- 확인: 아래 결과가 total 20 · translated 20 이면 성공
select count(*) as total,
       count(*) filter (where zh <> '' and ja <> '' and zht <> '') as translated
from public.foreigner_spots;
