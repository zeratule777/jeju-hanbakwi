# 샘플 사진 출처

샘플 관광지 사진은 [위키미디어 공용](https://commons.wikimedia.org)에서 가져왔고(테디베어뮤지엄 · 제주도립미술관 2장은 [Flickr](https://www.flickr.com), 빛의 벙커 · 휴애리 · 스누피가든 · 절물자연휴양림 4장은 한국관광공사 TourAPI), 각 사진의 라이선스(CC BY · CC BY-SA · CC0 · 퍼블릭 도메인 · 공공누리)에 따라 저작자와 라이선스를 표시합니다.

- 사진 파일은 `api/static/photos/` 에 있고(가로 960px, 원본을 고치지 않고 크기만 줄인 것 · 본태박물관 · 이중섭미술관은 세로 사진), 우리 서버가 `/photos/S001.jpg` 주소로 내줍니다. 수업 중 바깥 사이트 접속이 막혀도 사진이 나오게 하려는 것입니다.
- 화면에서는 상세 화면의 사진 아래에 출처를 보여 줍니다(`image_credit`, `image_source_url`).
- 웹의 외국인 아이디어 화면(`/foreigner`) 첫머리 큰 사진은 이 중 4장(`S001` · `S004` · `S016` · `S019`)을 `web/public/hero/` 에 씁니다. 화면 가득 늘어나므로 위키미디어 공용 원본에서 가로 2400px(동문시장은 원본 2048px)로 다시 받아 JPEG 82 로 줄였습니다(2026-12-03). 단, 협재(`hero/S004.jpg`)는 아래 표의 사진이 늘리면 뭉개져 보여 다른 사진으로 바꿨습니다 — Engin Cukuroglu · CC BY-SA 3.0 · [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_Hyeopje_Beach.jpg) (앱 `app/assets/foreigner/hero/S004.jpg` 도 같은 사진, 가로 960px). 출처는 사진 오른쪽 위에 표시합니다(`web/src/lib/heroSlides.ts`).
- 사진마다 아래 표의 라이선스가 그대로 적용됩니다(저장소의 다른 코드와 별개). CC BY-SA 사진을 고쳐서 다시 배포하면 같은 라이선스를 붙여야 합니다.
- 사진이 있는 곳 68 / 전체 68(2026-12-03 에 7곳 추가 `007_spot_photos.sql`, 이어서 Flickr 의 CC BY 2.0 사진으로 2곳 `008_spot_photos_flickr.sql`, 마지막 4곳은 TourAPI 의 한국관광공사 사진 `010_spot_photos_tourapi.sql`). 그중 3곳(이중섭미술관 · 흑돼지거리 · 아랑조을거리)은 그 장소 사진이 없어 가까운 장면으로 대신했습니다.
- TourAPI 사진(가로 940px)은 받은 파일을 그대로 씁니다. 공공누리 제1유형은 출처 표시만, 스누피가든 사진은 제3유형(출처 표시 + 변경 금지)이라 자르거나 크기를 바꾸지 않았습니다. 사진 오른쪽 아래의 한국관광공사 표시도 그대로 둡니다.
- 내 주제로 바꿀 때는 직접 찍은 사진이나 TourAPI 사진(한국관광공사, 공공누리 조건 확인)을 쓰세요.

| 파일 | 관광지 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `S001.jpg` | 성산일출봉 | Korea.net / Korean Culture and Information Service | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg) |
| `S002.jpg` | 한라산 어리목 탐방로 | Basile Morin | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Wooden_staircase_steps_in_the_forest_of_Hallasan_Park_Eorimok_Trail_at_dusk_on_Jeju_Island_in_South_Korea.jpg) |
| `S003.jpg` | 만장굴 | Gary Cycles | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Manjanggul_Lava_tube.jpg) |
| `S004.jpg` | 협재해수욕장 | Lcarrion88 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg) |
| `S005.jpg` | 우도 | Integral | CC BY-SA 2.0 kr | [보기](https://commons.wikimedia.org/wiki/File:Red_algal_nodule_beach.JPG) |
| `S006.jpg` | 천지연폭포 | Martin Chen | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg) |
| `S007.jpg` | 정방폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG) |
| `S008.jpg` | 섭지코지 | song songroov | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio_-_song_songroov_(7).jpg) |
| `S009.jpg` | 오설록 티뮤지엄 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:O%27Sulloc_Tea_Museum,_Jeju_(%EC%98%A4%EC%84%A4%EB%A1%9D_%EB%85%B9%EC%B0%A8%EB%B0%95%EB%AC%BC%EA%B4%80,_%EC%A0%9C%EC%A3%BC)_-_panoramio.jpg) |
| `S010.jpg` | 아쿠아플라넷 제주 | Camodr25 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hanwha_Aquaplanet_Jeju_Island_Entrance.JPG) |
| `S011.jpg` | 제주민속촌 | G41rn8 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_Folk_Village_IMG_2127.jpg) |
| `S012.jpg` | 국립제주박물관 | Republic of Korea from Seoul, Republic of Korea | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_10_(15926202611).jpg) |
| `S013.jpg` | 넥슨컴퓨터박물관 | Narnars0 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Nexon_Computer_Museum.jpg) |
| `S014.jpg` | 사려니숲길 | 기나ㅏㄴ | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%82%AC%EB%A0%A4%EB%8B%88%EC%88%B2%EA%B8%B8_%EC%99%B8%EB%B6%80_%EB%AA%A8%EC%8A%B5.jpg) |
| `S015.jpg` | 비자림 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Bijarim_nutmeg_forest_jeju_korea_3.jpg) |
| `S016.jpg` | 새별오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_03.jpg) |
| `S017.jpg` | 용머리해안 | Sadopaul | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Cliff_at_Yongmeori_Beach_(2025-01)_2.jpg) |
| `S018.jpg` | 카멜리아힐 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Waterfall,_Camellia_Hill,_Jeju_(%ED%8F%AD%ED%8F%AC,_%EC%A0%9C%EC%A3%BC_%EC%B9%B4%EB%A9%9C%EB%A6%AC%EC%95%84%ED%9E%90)_-_panoramio.jpg) |
| `S019.jpg` | 동문재래시장 | thddbwnd | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_dongmun_market_4.JPG) |
| `S020.jpg` | 서귀포매일올레시장 | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_03.jpg) |
| `S021.jpg` | 함덕해수욕장 | Hong Da Hyeon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg) |
| `S022.jpg` | 월정리해변 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_woljeongri_beach_2.jpg) |
| `S023.jpg` | 쇠소깍 | Jocelyndurrey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%87%A0%EC%86%8C%EA%B9%8D_(5).jpg) |
| `S024.jpg` | 산방산 | Korea.net / Korean Culture and Information Service | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Sanbangsan_(5983281424).jpg) |
| `S025.jpg` | 본태박물관 | 김나롱 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:본태박물관.jpg) |
| `S027.jpg` | 제주항공우주박물관 | Hunini | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Aerospace_Museum_20140606-01.JPG) |
| `S028.jpg` | 에코랜드 테마파크 | Christian Bolz | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Ecoland.jpg) |
| `S030.jpg` | 한림공원 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hallim_Park_21.jpg) |
| `S031.jpg` | 대포 주상절리대 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg) |
| `S032.jpg` | 용두암 | Bohao Zhao | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%A0%9C%EC%A3%BC_%ED%95%B4%EC%95%88_Yongduam_Rock_-_panoramio.jpg) |
| `S033.jpg` | 이호테우해수욕장 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Iho_Tewoo_Beach_05.jpg) |
| `S034.jpg` | 송악산 둘레길 | Lcarrion88 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Songaksan.jpg) |
| `S035.jpg` | 금오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Geum_Oreum_07.jpg) |
| `S036.jpg` | 아부오름 | Rastignac9 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:제주도_아부오름1.jpg) |
| `S038.jpg` | 김녕미로공원 | 골뱅이 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Gimnyeong_Maze_Park,_Jeju_(%EC%A0%9C%EC%A3%BC_%EA%B9%80%EB%85%95%EB%AF%B8%EB%A1%9C%EA%B3%B5%EC%9B%90)_-_panoramio.jpg) |
| `S039.jpg` | 제주돌문화공원 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Stone_Park_11.jpg) |
| `S040.jpg` | 이중섭미술관 (근처 나무로 대신) | Tool79 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:이중섭_박물관_근처_나무.jpg) |
| `S041.jpg` | 천제연폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall_02.JPG) |
| `S042.jpg` | 여미지식물원 | WSTAY.com | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Yeomiji.jpg) |
| `S043.jpg` | 제주4·3평화공원 | GtDX8NNO3Efn2oF6q0s3 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_4.3_Peace_Park_-_Memorial_Hall.jpg) |
| `S045.jpg` | 한담해안산책로 | Jeju Olle Foundation | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Olle_Route_15-B.jpg) |
| `S046.jpg` | 곽지해수욕장 | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg) |
| `S047.jpg` | 성읍민속마을 | Trainholic | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongeup_Historic_Village.jpg) |
| `S048.jpg` | 표선해수욕장 | Jocelyndurrey This photo was taken with LG G3 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%ED%91%9C%EC%84%A0%ED%95%B4%EB%B9%84%EC%B9%98%ED%95%B4%EB%B3%80_(1).jpg) |
| `S049.jpg` | 외돌개 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Oedolgae_2026_02.jpg) |
| `S050.jpg` | 중문색달해수욕장 | Jisoo-U | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jungmun_Beach_2.jpg) |
| `S051.jpg` | 제주현대미술관 | PODO Museum (photo provided by internal archive) | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:PODO_Museum_Front_View_2025.jpg) |
| `S052.jpg` | 수월봉 | Sohyeon Bak | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Suwol_Peak_Geo_Park_3.jpg) |
| `S053.jpg` | 마라도 | https://www.flickr.com/photos/87306261@N00/ | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Marado_Buildings.jpg) |
| `S054.jpg` | 테디베어뮤지엄 | amanderson2 | CC BY 2.0 | [보기](https://www.flickr.com/photos/amanderson/14865542879/) |
| `S055.jpg` | 제주도립미술관 | Kim MyoungSung(funcrush28) | CC BY 2.0 | [보기](https://www.flickr.com/photos/funcrush/6687789691/) |
| `S056.jpg` | 삼성혈 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Samseonghyeol_03.JPG) |
| `S057.jpg` | 제주목 관아 | Thddbwnd | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Gwandeokjeong_Pavilion_2.JPG) |
| `S058.jpg` | 도두봉 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Dodubong_05.jpg) |
| `S059.jpg` | 흑돼지거리 (돼지고기 구이로 대신) | eommina | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_BBQ.jpg) |
| `S060.jpg` | 국수문화거리 | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Gogi-guksu_2024.jpg) |
| `S061.jpg` | 아랑조을거리 (근처 서귀포매일올레시장으로 대신) | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_01.jpg) |
| `S062.jpg` | 모슬포항 방어거리 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Moseulpo_Port_02.jpg) |
| `S063.jpg` | 세화해변 카페거리 | Bohyunlee | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%84%B8%ED%99%94%ED%95%B4%EC%88%98%EC%9A%95%EC%9E%A52.JPG) |
| `S064.jpg` | 제주들불축제 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_01.jpg) |
| `S065.jpg` | 성산일출축제 | Sukkim1996 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Sunrise_with_Seongsan_Ilchulbong.jpg) |
| `S066.jpg` | 서귀포유채꽃축제 | Joycekim77 | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Canola_Flowers_Jeju_Island-_%EC%A0%9C%EC%A3%BC%EB%8F%84_%EC%9C%A0%EC%B1%84%EA%BD%83.jpg) |
| `S067.jpg` | 제주레일바이크 | ProjectManhattan | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Rail_Bike.jpg) |
| `S068.jpg` | 9.81파크 | Parksa9489 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:9.81파크_제주_링고_운행_중.jpg) |
| `S026.jpg` | 빛의 벙커 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/18/3548818_image2_1.jpg) |
| `S029.jpg` | 휴애리 자연생활공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/91/4066991_image2_1.jpg) |
| `S037.jpg` | 스누피가든 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/77/3354377_image2_1.jpg) |
| `S044.jpg` | 절물자연휴양림 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/58/4138058_image2_1.jpg) |

## 외국인 명소 샘플 20곳 (`web/public/foreigner-spots/`)

`web/src/lib/foreignerSpots.ts` 의 사진입니다. 위의 사진과 달리 **CC0 · 퍼블릭 도메인 사진만** 골랐습니다. 저작권 걱정 없이 쓸 수 있고 출처 표시 의무도 없지만, 고마움의 뜻으로 저작자를 적어 둡니다.

- 위키미디어 공용에서 검색한 뒤, 라이선스가 CC0 이거나 퍼블릭 도메인인 사진만 남기고 눈으로 장소를 확인했습니다. 가로 960px 축소본입니다.
- 해녀박물관은 박물관의 CC0 사진을 찾지 못해 **제주시의 해녀상 사진**을 대신 씁니다.
- 데이터 내용(요금 · 머무는 시간 · 외국인 편의 표시)은 수업용 더미 값입니다. TourAPI 키가 생기면 한국관광공사 영문 관광정보 서비스(EngService2)로 바꿉니다.

| 파일 | 관광지 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `seongsan.jpg` | 성산일출봉 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_01.jpg) |
| `hallasan.jpg` | 한라산 | 작자 미상 | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Hallasan_2.jpg) |
| `udo.jpg` | 우도 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Udo_Island_01.JPG) |
| `hamdeok.jpg` | 함덕해수욕장 | Hong Da Hyeon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg) |
| `cheonjiyeon.jpg` | 천지연폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Cheonjiyeon_Waterfall.JPG) |
| `jeongbang.jpg` | 정방폭포 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG) |
| `jusangjeolli.jpg` | 대포 주상절리대 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg) |
| `sanbangsan.jpg` | 산방산 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Sanbangsan_Mountain_01.jpg) |
| `yongduam.jpg` | 용두암 | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Yongduam_in_jeju.jpg) |
| `bijarim.jpg` | 비자림 | lumoplank | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Bijarim_Forest,_Jeju_-_Bijarim2495.jpg) |
| `dongmun.jpg` | 동문재래시장 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Dongmun_Market_01.JPG) |
| `stonepark.jpg` | 제주돌문화공원 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Dol_Hareubangs_in_Jeju_Stone_Park_01.jpg) |
| `cheonjeyeon.jpg` | 천제연폭포 | lumoplank | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall,_Jeju_-_Cheonjeyeon2548.jpg) |
| `gwakji.jpg` | 곽지해수욕장 | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg) |
| `samseonghyeol.jpg` | 삼성혈 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Samseonghyeol_01.JPG) |
| `gwandeokjeong.jpg` | 관덕정 | Abasaa | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Gwandeokjeong_01.JPG) |
| `yongmeori.jpg` | 용머리해안 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Yongmeori_Coast.jpg) |
| `olle.jpg` | 제주올레 18코스 | Teddy0408 | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Jeju_olle_road.JPG) |
| `geomunoreum.jpg` | 거문오름 | 강동희 | Public domain | [보기](https://commons.wikimedia.org/wiki/File:Geomunoreum.jpg) |
| `haenyeo.jpg` | 제주해녀박물관 (해녀상 사진) | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Statue_of_Haenyeo.jpg) |

## 제주 향토 음식 처음 10가지 (`web/public/foreigner-foods/`)

웹의 언어별 여행자 화면 '제주 향토 음식' 칸(`web/src/lib/jejuFoods.ts`)에 씁니다. 모두 위키미디어 공용 사진을 가로 960px 로 줄이기만 했습니다.
CC BY · CC BY-SA 사진은 저작자 표시가 의무라 카드마다 사진 아래에 저작자 · 라이선스 · 원본 링크를 보여 줍니다.
흑돼지 구이는 '제주 흑돼지'라고 확인되는 공개 사진을 찾지 못해, 같은 제주 돼지고기 음식인 돔베고기로 바꿨습니다.

| 파일 | 음식 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `momguk.jpg` | 몸국 | 공석배 | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%8B%A0%EC%84%A4%EC%98%A4%EB%A6%84_%EB%AA%B8%EA%B5%AD.jpg) |
| `gogi-guksu.jpg` | 고기국수 | 신동혁 | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gogi-guksu.jpg) |
| `dombe-gogi.jpg` | 돔베고기 | 신동혁 | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Dombe-gogi.jpg) |
| `galchi-jorim.jpg` | 갈치조림 | 세미짱 | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Galchi-jorim.jpg) |
| `okdom-gui.jpg` | 옥돔구이 | 아침꿀물 (Flickr) | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_cuisine-Jeju_Island-Okdom_gui-Grilled_Tilefish-01.jpg) |
| `jeonbok-juk.jpg` | 전복죽 | bryan... (Flickr) | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeonbok-juk.jpg) |
| `jari-mulhoe.jpg` | 자리물회 | Tong-Seob Kim (Flickr) | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_cuisine-Jeju-Jari_mulhoe-Sliced_raw_damselfish_with_spicy_sauce-01.jpg) |
| `hanchi-mulhoe.jpg` | 한치물회 | SEEMS (Flickr) | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_cuisine-Hanchi_mulhoe-Sliced_raw_mitra_squid_and_vegetables_in_cold_and_spicy_soup-01.jpg) |
| `bing-tteok.jpg` | 빙떡 | Tong-Seob Kim (Flickr) | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_cuisine-Jeju_Island-Bingtteok-01.jpg) |
| `omegi-tteok.jpg` | 오메기떡 | 3hrAgency | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%98%A4%EB%A9%94%EA%B8%B0%EB%96%A1_%EC%A0%95%EB%A9%B4.jpg) |

## 향토 음식 갤러리 사진 (`web/public/foreigner-foods/<음식>-<번호>.jpg`, 앱 `app/assets/foreigner/foods/`)

음식 카드의 '사진 n장' 갤러리에서 대표 사진 다음으로 넘겨 보는 사진입니다(8가지 · 25장, 2026-12-04).
- 한국관광공사 포토코리아(관광사진 정보 API, 공공누리 제1유형): 출처 표시 조건으로 변경 허용 — 가로 960px 로 줄였습니다.
- 위키미디어 공용(CC BY · CC BY-SA): 가로 960px 썸네일을 받았습니다.
- TourAPI 음식점 사진(공공누리 제3유형, 변경 금지): 받은 그대로 둡니다.
- 한치물회 · 빙떡은 그 음식 사진을 더 찾지 못해(다른 음식 · 박물관 모형뿐) 갤러리가 없습니다.

| 파일 | 음식 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `momguk-1.jpg` | 몸국 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/70/2027470.jpg) |
| `momguk-2.jpg` | 몸국 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/68/2027468.jpg) |
| `momguk-3.jpg` | 몸국 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/64/1805764.jpg) |
| `momguk-4.jpg` | 몸국 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/63/1805763.jpg) |
| `gogi-guksu-1.jpg` | 고기국수 | 황성훈 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/01/3052901.jpg) |
| `gogi-guksu-2.jpg` | 고기국수 | 한국관광공사 이경연 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/24/2609724.jpg) |
| `gogi-guksu-3.jpg` | 고기국수 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/99/1861999.jpg) |
| `gogi-guksu-4.jpg` | 고기국수 | 한국관광공사 이경연 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/25/2609725.jpg) |
| `dombe-gogi-1.jpg` | 돔베고기 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/66/2836966_image2_1.jpg) |
| `dombe-gogi-2.jpg` | 돔베고기 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/67/2836967_image2_1.jpg) |
| `galchi-jorim-1.jpg` | 갈치조림 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/98/2814598.jpg) |
| `galchi-jorim-2.jpg` | 갈치조림 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/34/2010234.jpg) |
| `galchi-jorim-3.jpg` | 갈치조림 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/21/2704221.jpg) |
| `galchi-jorim-4.jpg` | 갈치조림 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/24/2704224.jpg) |
| `okdom-gui-1.jpg` | 옥돔구이 | SEEMS (Flickr) | CC BY-SA 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_grilled_tile_fish-Okdom_gui-01.jpg) |
| `okdom-gui-2.jpg` | 옥돔구이 | Korea.net (KOCIS) | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6279277436).jpg) |
| `jeonbok-juk-1.jpg` | 전복죽 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/88/1923588.jpg) |
| `jeonbok-juk-2.jpg` | 전복죽 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/91/1012991.jpg) |
| `jeonbok-juk-3.jpg` | 전복죽 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/87/1923587.jpg) |
| `jeonbok-juk-4.jpg` | 전복죽 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_breakfast_abalone_porridge.jpg) |
| `jari-mulhoe-1.jpg` | 자리물회 | 김형찬 | CC BY 2.0 kr | [보기](https://commons.wikimedia.org/wiki/File:Jaridom-mulhoe.jpg) |
| `omegi-tteok-1.jpg` | 오메기떡 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/26/1940426.jpg) |
| `omegi-tteok-2.jpg` | 오메기떡 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/24/1940424.jpg) |
| `omegi-tteok-3.jpg` | 오메기떡 | Republic of Korea (Flickr) | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_11_(15741302010).jpg) |
| `omegi-tteok-4.jpg` | 오메기떡 | Republic of Korea (Flickr) | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_22_(15742851197).jpg) |

## 뒤에 더한 향토 음식 4가지 (`web/public/foreigner-foods/`, 앱 `app/assets/foreigner/foods/`)

해물뚝배기 · 보말칼국수 · 성게미역국 · 고등어회의 대표 사진과 갤러리 사진입니다(14장, 2026-12-04).
모두 한국관광공사 포토코리아(관광사진 정보 API, 공공누리 제1유형)에서 제주에서 찍은 사진을 골라 가로 960px(세로 사진은 세로 960px)로 줄였습니다.
흑돼지구이는 구운 흑돼지 사진이 없어(거리 · 간판 사진뿐) 넣지 않았습니다.

| 파일 | 음식 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `haemul-ttukbaegi.jpg` | 해물뚝배기 (대표) | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/73/1805773.jpg) |
| `haemul-ttukbaegi-1.jpg` | 해물뚝배기 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/99/2005099.jpg) |
| `haemul-ttukbaegi-2.jpg` | 해물뚝배기 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/96/2005096.jpg) |
| `haemul-ttukbaegi-3.jpg` | 해물뚝배기 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/69/1940369.jpg) |
| `haemul-ttukbaegi-4.jpg` | 해물뚝배기 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/68/1940368.jpg) |
| `bomal-kalguksu.jpg` | 보말칼국수 (대표) | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/56/1940356.jpg) |
| `bomal-kalguksu-1.jpg` | 보말칼국수 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/53/1940353.jpg) |
| `seonge-miyeokguk.jpg` | 성게미역국 (대표) | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/04/2814604.jpg) |
| `seonge-miyeokguk-1.jpg` | 성게미역국 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/05/2814605.jpg) |
| `godeungeo-hoe.jpg` | 고등어회 (대표) | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/96/2704296.jpg) |
| `godeungeo-hoe-1.jpg` | 고등어회 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/85/2704285.jpg) |
| `godeungeo-hoe-2.jpg` | 고등어회 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/98/2704298.jpg) |
| `godeungeo-hoe-3.jpg` | 고등어회 | 한국관광공사 이범수 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/68/2704268.jpg) |
| `godeungeo-hoe-4.jpg` | 고등어회 | 한국관광공사 김지호 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms2/website/83/2704283.jpg) |

## '이 나라 여행자에게 인기' 체험 · 음식 사진 (`web/public/popular-picks/`, 앱 `app/assets/foreigner/picks/`)

명소 20곳에 없는 추천(애월 카페거리 · 흑돼지 거리 · 제주 승마체험)에 붙인 사진입니다(`web/src/lib/popularPicks.ts`). 모두 CC0 이고 가로 960px 로 줄이기만 했습니다.
알맞은 사진이 없어 가까운 장면으로 대신한 것이 있습니다: 카페거리는 애월 바다(카페거리가 마주한 바다), 흑돼지 거리는 '흑돼지'라고 적히지 않은 두툼한 돼지고기 숯불구이, 승마체험은 오름 앞의 제주마(타는 모습은 아님).

| 파일 | 추천 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `aewol-coast.jpg` | 애월 카페거리 (繁體中文) | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Aewol_in_Jeju.jpg) |
| `pork-bbq.jpg` | 흑돼지 거리 (繁體中文 · 日本語) | eommina | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Korean_BBQ.jpg) |
| `jeju-horse.jpg` | 제주 승마체험 (日本語) | MOON YOUNG GUN | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_horse_2.jpg) |

## 외국인 명소 갤러리 사진 (`api/static/gallery/`)

자세히 보기 창에서 대표 사진 다음으로 넘겨 보는 사진입니다(곳마다 2~5장, 모두 95장, 2026-12-04). 한국관광공사 TourAPI(KorService2 `detailImage2`)에서 받은 사진 중 그 장소가 잘 보이는 것을 골랐고(편의시설 · 안내판 사진은 뺌), 받은 파일을 그대로 씁니다. 공공누리 제1유형은 출처 표시, 제3유형은 출처 표시 + 변경 금지라 자르거나 크기를 바꾸지 않고, 화면에서도 자르지 않고 통째로 보여 줍니다. 산방산은 산 자체 항목이 없어 산방굴사, 올레 18코스는 김만덕기념관–조천 구간 사진입니다.

| 파일 | 명소 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `seongsan-1.jpg` | 성산일출봉 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/87/2653587_image2_1.jpg) |
| `seongsan-2.jpg` | 성산일출봉 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/86/2653586_image2_1.jpg) |
| `seongsan-3.jpg` | 성산일출봉 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/00/2613500_image2_1.jpg) |
| `seongsan-4.jpg` | 성산일출봉 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/81/2944281_image2_1.bmp) |
| `seongsan-5.jpg` | 성산일출봉 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/82/2944282_image2_1.bmp) |
| `hallasan-1.jpg` | 한라산 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/38/3460338_image2_1.jpg) |
| `hallasan-2.jpg` | 한라산 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/49/3459949_image2_1.jpg) |
| `hallasan-3.jpg` | 한라산 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/14/3460314_image2_1.jpg) |
| `hallasan-4.jpg` | 한라산 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/95/3460395_image2_1.jpg) |
| `hallasan-5.jpg` | 한라산 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/43/3460343_image2_1.jpg) |
| `udo-1.jpg` | 우도 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/78/3554778_image2_1.jpg) |
| `udo-2.jpg` | 우도 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/79/3554779_image2_1.jpg) |
| `udo-3.jpg` | 우도 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/70/3554770_image2_1.jpg) |
| `udo-4.jpg` | 우도 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/72/3554772_image2_1.jpg) |
| `udo-5.jpg` | 우도 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/75/3554775_image2_1.jpg) |
| `hamdeok-1.jpg` | 함덕해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/07/3354607_image2_1.jpg) |
| `hamdeok-2.jpg` | 함덕해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/08/3354608_image2_1.jpg) |
| `hamdeok-3.jpg` | 함덕해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/05/3354605_image2_1.jpg) |
| `hamdeok-4.jpg` | 함덕해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/04/3354604_image2_1.jpg) |
| `hamdeok-5.jpg` | 함덕해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/02/3354602_image2_1.jpg) |
| `cheonjiyeon-1.jpg` | 천지연폭포 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/31/2918131_image2_1.JPG) |
| `cheonjiyeon-2.jpg` | 천지연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/99/3011799_image2_1.jpg) |
| `cheonjiyeon-3.jpg` | 천지연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/98/3011798_image2_1.jpg) |
| `cheonjiyeon-4.jpg` | 천지연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/40/4094040_image2_1.jpg) |
| `cheonjiyeon-5.jpg` | 천지연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/45/4094045_image2_1.jpg) |
| `jeongbang-1.jpg` | 정방폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/83/3406883_image2_1.jpg) |
| `jeongbang-2.jpg` | 정방폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/82/3406882_image2_1.jpg) |
| `jeongbang-3.jpg` | 정방폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/98/3430298_image2_1.jpg) |
| `jeongbang-4.jpg` | 정방폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/78/3406878_image2_1.jpg) |
| `jeongbang-5.jpg` | 정방폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/36/3052936_image2_1.jpg) |
| `jusangjeolli-1.jpg` | 대포 주상절리대 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/62/3535262_image2_1.jpg) |
| `jusangjeolli-2.jpg` | 대포 주상절리대 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/63/3535263_image2_1.jpg) |
| `jusangjeolli-3.jpg` | 대포 주상절리대 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/64/3535264_image2_1.jpg) |
| `sanbangsan-1.jpg` | 산방산(산방굴사) | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/60/3384460_image2_1.jpg) |
| `sanbangsan-2.jpg` | 산방산(산방굴사) | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/38/4115438_image2_1.jpg) |
| `sanbangsan-3.jpg` | 산방산(산방굴사) | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/61/3384461_image2_1.jpg) |
| `sanbangsan-4.jpg` | 산방산(산방굴사) | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/40/4115440_image2_1.jpg) |
| `sanbangsan-5.jpg` | 산방산(산방굴사) | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/42/4115442_image2_1.jpg) |
| `yongduam-1.jpg` | 용두암 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/26/4127226_image2_1.jpg) |
| `yongduam-2.jpg` | 용두암 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/51/4127251_image2_1.jpg) |
| `yongduam-3.jpg` | 용두암 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/66/4127266_image2_1.jpg) |
| `yongduam-4.jpg` | 용두암 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/38/4127238_image2_1.jpg) |
| `yongduam-5.jpg` | 용두암 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource_photo/50/4127250_image2_1.jpg) |
| `bijarim-1.jpg` | 비자림 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/07/4075307_image2_1.jpg) |
| `bijarim-2.jpg` | 비자림 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/10/4075310_image2_1.jpg) |
| `bijarim-3.jpg` | 비자림 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/26/3350626_image2_1.jpg) |
| `bijarim-4.jpg` | 비자림 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/30/3350630_image2_1.jpg) |
| `bijarim-5.jpg` | 비자림 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/08/4075308_image2_1.jpg) |
| `dongmun-1.jpg` | 동문재래시장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/18/3039518_image2_1.jpg) |
| `dongmun-2.jpg` | 동문재래시장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/13/3039513_image2_1.jpg) |
| `dongmun-3.jpg` | 동문재래시장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/63/3039563_image2_1.jpeg) |
| `dongmun-4.jpg` | 동문재래시장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/62/3039562_image2_1.jpeg) |
| `stonepark-1.jpg` | 제주돌문화공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/84/3586284_image2_1.jpg) |
| `stonepark-2.jpg` | 제주돌문화공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/93/3586293_image2_1.jpg) |
| `stonepark-3.jpg` | 제주돌문화공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/82/3586282_image2_1.jpg) |
| `stonepark-4.jpg` | 제주돌문화공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/90/3586290_image2_1.jpg) |
| `stonepark-5.jpg` | 제주돌문화공원 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/88/3586288_image2_1.jpg) |
| `cheonjeyeon-1.jpg` | 천제연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/61/3552161_image2_1.jpg) |
| `cheonjeyeon-2.jpg` | 천제연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/64/4109164_image2_1.JPG) |
| `cheonjeyeon-3.jpg` | 천제연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/69/4109169_image2_1.JPG) |
| `cheonjeyeon-4.jpg` | 천제연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/67/4109167_image2_1.JPG) |
| `cheonjeyeon-5.jpg` | 천제연폭포 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/62/3552162_image2_1.jpg) |
| `gwakji-1.jpg` | 곽지해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/27/3053127_image2_1.jpg) |
| `gwakji-2.jpg` | 곽지해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/26/3053126_image2_1.jpg) |
| `gwakji-3.jpg` | 곽지해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/32/3053132_image2_1.jpg) |
| `gwakji-4.jpg` | 곽지해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/34/3053134_image2_1.jpg) |
| `gwakji-5.jpg` | 곽지해수욕장 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/36/3053136_image2_1.jpg) |
| `samseonghyeol-1.jpg` | 삼성혈 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/40/4110140_image2_1.jpeg) |
| `samseonghyeol-2.jpg` | 삼성혈 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/42/4110142_image2_1.jpg) |
| `samseonghyeol-3.jpg` | 삼성혈 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/44/3555444_image2_1.jpg) |
| `samseonghyeol-4.jpg` | 삼성혈 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/47/3555447_image2_1.jpg) |
| `samseonghyeol-5.jpg` | 삼성혈 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/39/4110139_image2_1.jpeg) |
| `gwandeokjeong-1.jpg` | 관덕정 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/39/3403539_image2_1.jpg) |
| `gwandeokjeong-2.jpg` | 관덕정 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/36/3403536_image2_1.jpg) |
| `gwandeokjeong-3.jpg` | 관덕정 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/37/3403537_image2_1.jpg) |
| `gwandeokjeong-4.jpg` | 관덕정 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/82/4074282_image2_1.jpg) |
| `gwandeokjeong-5.jpg` | 관덕정 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/38/3403538_image2_1.jpg) |
| `yongmeori-1.jpg` | 용머리해안 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/02/3403902_image2_1.jpg) |
| `yongmeori-2.jpg` | 용머리해안 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/99/3403899_image2_1.jpg) |
| `yongmeori-3.jpg` | 용머리해안 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/03/3403903_image2_1.jpg) |
| `yongmeori-4.jpg` | 용머리해안 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/08/3403908_image2_1.jpg) |
| `yongmeori-5.jpg` | 용머리해안 | 한국관광공사 | 공공누리 제3유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/04/3403904_image2_1.jpg) |
| `olle18-1.jpg` | 제주올레 18코스 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/12/3554212_image2_1.jpg) |
| `olle18-2.jpg` | 제주올레 18코스 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/11/3554211_image2_1.jpg) |
| `olle18-3.jpg` | 제주올레 18코스 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/09/3554209_image2_1.jpg) |
| `olle18-4.jpg` | 제주올레 18코스 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/14/3554214_image2_1.jpg) |
| `geomunoreum-1.jpg` | 거문오름 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/75/4146075_image2_1.jpg) |
| `geomunoreum-2.jpg` | 거문오름 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/73/4146073_image2_1.jpg) |
| `geomunoreum-3.jpg` | 거문오름 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/69/4146069_image2_1.jpg) |
| `geomunoreum-4.jpg` | 거문오름 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/70/4146070_image2_1.jpg) |
| `haenyeo-1.jpg` | 제주해녀박물관 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/95/4145595_image2_1.jpg) |
| `haenyeo-2.jpg` | 제주해녀박물관 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/02/4145602_image2_1.jpg) |
| `haenyeo-3.jpg` | 제주해녀박물관 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/01/4145601_image2_1.jpg) |
| `haenyeo-4.jpg` | 제주해녀박물관 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/99/4145599_image2_1.jpg) |
| `haenyeo-5.jpg` | 제주해녀박물관 | 한국관광공사 | 공공누리 제1유형 | [보기](https://tong.visitkorea.or.kr/cms/resource/98/4145598_image2_1.jpg) |
