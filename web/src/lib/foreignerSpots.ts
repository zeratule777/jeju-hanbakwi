// 외국인 여행자용 제주 명소 샘플 데이터 20곳.
//
// 왜 샘플인가: 주제에 맞는 공공데이터는 한국관광공사 '영문 관광정보 서비스(EngService2)'인데,
// 아직 TOUR_API_KEY 가 없어 받아 오지 못했습니다. 그래서 그 응답 모양(영문 이름 · 주소 · 좌표 · 대표 사진)을
// 본떠 직접 만들었습니다. 키가 생기면 api/ 서버가 EngService2 를 불러 같은 모양으로 돌려주게 바꿉니다.
//
// - 이름 · 권역 · 좌표는 실제 장소 기준의 대략값입니다(지도에서 찾을 때는 mapQuery 를 씁니다).
// - 요금 · 머무는 시간 · 외국인 편의 표시는 수업용 '더미' 값입니다. 실제와 다를 수 있습니다.
// - 사진은 모두 위키미디어 공용의 CC0 · 퍼블릭 도메인 사진입니다(저작권 걱정 없이 쓸 수 있음).
//   의무는 아니지만 고마움의 뜻으로 저작자와 원본 주소를 함께 둡니다(docs/photo-credits.md).
import type { ZoneId } from "./jejuZones";
import type { ForeignerSpotDto } from "./types";

export type SpotKind = "바다" | "오름·산" | "폭포" | "숲" | "시장" | "역사" | "문화" | "걷기";

export type SpotPhoto = {
  src: string; // web/public 기준 주소
  author: string;
  license: "CC0" | "Public domain";
  sourceUrl: string;
};

export type ForeignerSpot = {
  id: string;
  ko: string; // 한글 이름(기사님께 보여 줄 이름)
  roman: string; // 소리 나는 대로
  en: string; // 영어 이름
  zh: string; // 중국어(간체) 이름 — 중국어권 여행자용
  zone: ZoneId;
  kind: SpotKind;
  addressKo: string;
  lat: number;
  lng: number;
  mapQuery: string;
  blurbEn: string; // 외국인에게 보여 줄 한 줄 소개
  blurbZh: string; // 같은 소개의 중국어(간체)
  tipKo: string; // 외국인 여행자에게 주는 한마디
  // 아래는 수업용 더미 값
  free: boolean; // 입장료 없음
  indoor: boolean; // 비 오는 날에도 좋음
  stayMinutes: number; // 둘러보는 데 드는 대략 시간
  englishSign: boolean; // 영어 안내판이 있음
  photo: SpotPhoto;
};

const WIKI = "https://commons.wikimedia.org/wiki/File:";

export const FOREIGNER_SPOTS: ForeignerSpot[] = [
  {
    id: "seongsan", ko: "성산일출봉", roman: "Seongsan Ilchulbong", en: "Seongsan Sunrise Peak", zh: "城山日出峰",
    zone: "east", kind: "오름·산", addressKo: "서귀포시 성산읍 성산리", lat: 33.4581, lng: 126.9426, mapQuery: "성산일출봉",
    blurbEn: "A volcanic crater rising from the sea. About 30 minutes of stairs to the top.",
    blurbZh: "从海上升起的火山口，登顶要爬约30分钟的台阶。",
    tipKo: "해 뜨기 한 시간 전에 출발하세요. 정상까지 계단이 이어져요.",
    free: false, indoor: false, stayMinutes: 90, englishSign: true,
    photo: { src: "/foreigner-spots/seongsan.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Seongsan_Ilchulbong_01.jpg` },
  },
  {
    id: "hallasan", ko: "한라산", roman: "Hallasan", en: "Hallasan Mountain", zh: "汉拏山",
    zone: "seogwipo", kind: "오름·산", addressKo: "제주시 · 서귀포시 경계", lat: 33.3617, lng: 126.5292, mapQuery: "한라산국립공원",
    blurbEn: "South Korea's highest peak. Some trails need an online reservation.",
    blurbZh: "韩国最高峰，部分登山路线需要提前网上预约。",
    tipKo: "정상 코스는 미리 예약해야 해요. 겨울에는 아이젠을 챙기세요.",
    free: true, indoor: false, stayMinutes: 480, englishSign: true,
    photo: { src: "/foreigner-spots/hallasan.jpg", author: "작자 미상", license: "Public domain", sourceUrl: `${WIKI}Hallasan_2.jpg` },
  },
  {
    id: "udo", ko: "우도", roman: "Udo", en: "Udo Island", zh: "牛岛",
    zone: "east", kind: "바다", addressKo: "제주시 우도면", lat: 33.5064, lng: 126.9536, mapQuery: "우도",
    blurbEn: "A small island 15 minutes by ferry. Rent an e-bike and ride around the coast.",
    blurbZh: "坐渡轮约15分钟的小岛，可以租电动自行车沿海岸环岛。",
    tipKo: "성산항에서 배를 타요. 바람이 세면 배가 쉬는 날이 있어요.",
    free: false, indoor: false, stayMinutes: 240, englishSign: false,
    photo: { src: "/foreigner-spots/udo.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Udo_Island_01.JPG` },
  },
  {
    id: "hamdeok", ko: "함덕해수욕장", roman: "Hamdeok Haesuyokjang", en: "Hamdeok Beach", zh: "咸德海水浴场",
    zone: "east", kind: "바다", addressKo: "제주시 조천읍 함덕리", lat: 33.5432, lng: 126.6697, mapQuery: "함덕해수욕장",
    blurbEn: "Shallow emerald water close to Jeju City. Easy to reach by bus.",
    blurbZh: "离济州市很近的浅水翡翠色海滩，坐公交车就能到。",
    tipKo: "공항에서 버스로 40분쯤이에요. 해변 옆 서우봉에 오르면 바다가 한눈에 보여요.",
    free: true, indoor: false, stayMinutes: 90, englishSign: false,
    photo: { src: "/foreigner-spots/hamdeok.jpg", author: "Hong Da Hyeon", license: "CC0", sourceUrl: `${WIKI}Hamdeok_Beach.jpg` },
  },
  {
    id: "cheonjiyeon", ko: "천지연폭포", roman: "Cheonjiyeon Pokpo", en: "Cheonjiyeon Waterfall", zh: "天地渊瀑布",
    zone: "seogwipo", kind: "폭포", addressKo: "서귀포시 천지동", lat: 33.2470, lng: 126.5544, mapQuery: "천지연폭포",
    blurbEn: "A flat, easy walk to a waterfall. Lit up in the evening.",
    blurbZh: "沿平坦好走的小路就能到达的瀑布，晚上有灯光。",
    tipKo: "주차장에서 평평한 길로 걸어갈 수 있어요. 저녁에는 불이 켜져요.",
    free: false, indoor: false, stayMinutes: 40, englishSign: true,
    photo: { src: "/foreigner-spots/cheonjiyeon.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Cheonjiyeon_Waterfall.JPG` },
  },
  {
    id: "jeongbang", ko: "정방폭포", roman: "Jeongbang Pokpo", en: "Jeongbang Waterfall", zh: "正房瀑布",
    zone: "seogwipo", kind: "폭포", addressKo: "서귀포시 동홍동", lat: 33.2448, lng: 126.5715, mapQuery: "정방폭포",
    blurbEn: "A waterfall that drops straight into the sea.",
    blurbZh: "直接落入大海的瀑布。",
    tipKo: "바다로 바로 떨어지는 폭포예요. 바위가 미끄러우니 운동화를 신으세요.",
    free: false, indoor: false, stayMinutes: 30, englishSign: true,
    photo: { src: "/foreigner-spots/jeongbang.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Jeongbang_Waterfall_01.JPG` },
  },
  {
    id: "jusangjeolli", ko: "대포 주상절리대", roman: "Daepo Jusangjeolli", en: "Jusangjeolli Cliff", zh: "大浦柱状节理带",
    zone: "seogwipo", kind: "바다", addressKo: "서귀포시 중문동", lat: 33.2379, lng: 126.4254, mapQuery: "대포주상절리",
    blurbEn: "Hexagonal lava columns along the coast, like giant stone pencils.",
    blurbZh: "海岸边的六角形熔岩石柱，像一支支巨大的石头铅笔。",
    tipKo: "중문 관광단지 바로 옆이에요. 파도가 센 날 더 멋있어요.",
    free: false, indoor: false, stayMinutes: 30, englishSign: true,
    photo: { src: "/foreigner-spots/jusangjeolli.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Daepo_Jusangjeolli_Cliff_02.jpg` },
  },
  {
    id: "sanbangsan", ko: "산방산", roman: "Sanbangsan", en: "Sanbangsan Mountain", zh: "山房山",
    zone: "west", kind: "오름·산", addressKo: "서귀포시 안덕면 사계리", lat: 33.2384, lng: 126.3133, mapQuery: "산방산",
    blurbEn: "A bell-shaped mountain with a small cave temple halfway up.",
    blurbZh: "钟形的山，半山腰有一座小小的石窟寺。",
    tipKo: "용머리해안과 붙어 있어 함께 돌기 좋아요. 봄에는 유채꽃이 피어요.",
    free: false, indoor: false, stayMinutes: 60, englishSign: false,
    photo: { src: "/foreigner-spots/sanbangsan.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Sanbangsan_Mountain_01.jpg` },
  },
  {
    id: "yongduam", ko: "용두암", roman: "Yongduam", en: "Dragon Head Rock", zh: "龙头岩",
    zone: "jeju", kind: "바다", addressKo: "제주시 용담이동", lat: 33.5162, lng: 126.5120, mapQuery: "용두암",
    blurbEn: "A lava rock shaped like a dragon's head, 10 minutes from the airport.",
    blurbZh: "形状像龙头的熔岩，离机场约10分钟。",
    tipKo: "공항에서 가까워 첫날이나 마지막 날 잠깐 들르기 좋아요.",
    free: true, indoor: false, stayMinutes: 20, englishSign: true,
    photo: { src: "/foreigner-spots/yongduam.jpg", author: "Jeong seolah", license: "CC0", sourceUrl: `${WIKI}Yongduam_in_jeju.jpg` },
  },
  {
    id: "bijarim", ko: "비자림", roman: "Bijarim", en: "Bijarim Nutmeg Forest", zh: "榧子林",
    zone: "east", kind: "숲", addressKo: "제주시 구좌읍 평대리", lat: 33.4908, lng: 126.8104, mapQuery: "비자림",
    blurbEn: "A quiet forest of old nutmeg trees with a soft red-gravel path.",
    blurbZh: "古老榧树组成的安静森林，铺着松软的红色火山石小路。",
    tipKo: "그늘이 많아 한여름에도 걷기 좋아요. 한 바퀴 한 시간쯤 걸려요.",
    free: false, indoor: false, stayMinutes: 60, englishSign: false,
    photo: { src: "/foreigner-spots/bijarim.jpg", author: "lumoplank", license: "CC0", sourceUrl: `${WIKI}Bijarim_Forest,_Jeju_-_Bijarim2495.jpg` },
  },
  {
    id: "dongmun", ko: "동문재래시장", roman: "Dongmun Jaerae Sijang", en: "Dongmun Traditional Market", zh: "东门传统市场",
    zone: "jeju", kind: "시장", addressKo: "제주시 이도1동", lat: 33.5124, lng: 126.5281, mapQuery: "제주 동문재래시장",
    blurbEn: "Tangerines, street food and a night market under one roof.",
    blurbZh: "橘子、小吃和夜市都在同一个屋顶下。",
    tipKo: "감귤과 먹거리가 가득해요. 손으로 가리켜 주문해도 괜찮아요.",
    free: true, indoor: true, stayMinutes: 60, englishSign: false,
    photo: { src: "/foreigner-spots/dongmun.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Dongmun_Market_01.JPG` },
  },
  {
    id: "stonepark", ko: "제주돌문화공원", roman: "Jeju Dolmunhwa Gongwon", en: "Jeju Stone Park", zh: "济州石文化公园",
    zone: "east", kind: "문화", addressKo: "제주시 조천읍 교래리", lat: 33.4446, lng: 126.6612, mapQuery: "제주돌문화공원",
    blurbEn: "Hundreds of 'dol hareubang' stone grandfathers and the island's creation myth.",
    blurbZh: "数百座“石头爷爷”石像和济州岛的创世神话。",
    tipKo: "돌하르방이 가득한 넓은 공원이에요. 전시관은 실내라 비 오는 날도 좋아요.",
    free: false, indoor: true, stayMinutes: 90, englishSign: true,
    photo: { src: "/foreigner-spots/stonepark.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Dol_Hareubangs_in_Jeju_Stone_Park_01.jpg` },
  },
  {
    id: "cheonjeyeon", ko: "천제연폭포", roman: "Cheonjeyeon Pokpo", en: "Cheonjeyeon Waterfall", zh: "天帝渊瀑布",
    zone: "seogwipo", kind: "폭포", addressKo: "서귀포시 중문동", lat: 33.2524, lng: 126.4185, mapQuery: "천제연폭포",
    blurbEn: "Three-tier waterfalls and an arched bridge in the Jungmun resort area.",
    blurbZh: "中文旅游区里的三段瀑布和拱桥。",
    tipKo: "폭포가 세 단으로 이어져요. 계단이 많으니 편한 신발을 신으세요.",
    free: false, indoor: false, stayMinutes: 50, englishSign: true,
    photo: { src: "/foreigner-spots/cheonjeyeon.jpg", author: "lumoplank", license: "CC0", sourceUrl: `${WIKI}Cheonjeyeon_Waterfall,_Jeju_-_Cheonjeyeon2548.jpg` },
  },
  {
    id: "gwakji", ko: "곽지해수욕장", roman: "Gwakji Haesuyokjang", en: "Gwakji Beach", zh: "郭支海水浴场",
    zone: "west", kind: "바다", addressKo: "제주시 애월읍 곽지리", lat: 33.4505, lng: 126.3050, mapQuery: "곽지해수욕장",
    blurbEn: "A wide white-sand beach on the west coast, famous for sunsets.",
    blurbZh: "西海岸宽阔的白沙海滩，以日落闻名。",
    tipKo: "해 질 녘에 가면 노을이 예뻐요. 근처에 카페가 많아요.",
    free: true, indoor: false, stayMinutes: 60, englishSign: false,
    photo: { src: "/foreigner-spots/gwakji.jpg", author: "Jeong seolah", license: "CC0", sourceUrl: `${WIKI}Gwakji_Beach_in_Jeju_Island,_2022.jpg` },
  },
  {
    id: "samseonghyeol", ko: "삼성혈", roman: "Samseonghyeol", en: "Samseonghyeol Shrine", zh: "三姓穴",
    zone: "jeju", kind: "역사", addressKo: "제주시 이도1동", lat: 33.5045, lng: 126.5299, mapQuery: "삼성혈",
    blurbEn: "Three holes where, legend says, the first people of Jeju came from the ground.",
    blurbZh: "传说中济州最早的人类从这三个洞穴里走出来。",
    tipKo: "제주 탄생 신화가 깃든 곳이에요. 영어 안내 영상이 있어요.",
    free: false, indoor: false, stayMinutes: 40, englishSign: true,
    photo: { src: "/foreigner-spots/samseonghyeol.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Samseonghyeol_01.JPG` },
  },
  {
    id: "gwandeokjeong", ko: "관덕정", roman: "Gwandeokjeong", en: "Gwandeokjeong Pavilion", zh: "观德亭",
    zone: "jeju", kind: "역사", addressKo: "제주시 삼도2동", lat: 33.5131, lng: 126.5217, mapQuery: "관덕정",
    blurbEn: "A 15th-century pavilion next to the old Jeju government office.",
    blurbZh: "济州牧官衙旁边一座15世纪的亭子。",
    tipKo: "제주목 관아와 붙어 있어요. 동문시장에서 걸어서 15분이에요.",
    free: true, indoor: false, stayMinutes: 30, englishSign: true,
    photo: { src: "/foreigner-spots/gwandeokjeong.jpg", author: "Abasaa", license: "Public domain", sourceUrl: `${WIKI}Gwandeokjeong_01.JPG` },
  },
  {
    id: "yongmeori", ko: "용머리해안", roman: "Yongmeori Haean", en: "Yongmeori Coast", zh: "龙头海岸",
    zone: "west", kind: "바다", addressKo: "서귀포시 안덕면 사계리", lat: 33.2316, lng: 126.3147, mapQuery: "용머리해안",
    blurbEn: "Layered sandstone cliffs you can walk beside at low tide.",
    blurbZh: "退潮时可以沿着层层砂岩悬崖散步。",
    tipKo: "물때와 파도에 따라 문을 닫는 날이 있어요. 가기 전에 꼭 확인하세요.",
    free: false, indoor: false, stayMinutes: 50, englishSign: false,
    photo: { src: "/foreigner-spots/yongmeori.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Yongmeori_Coast.jpg` },
  },
  {
    id: "olle18", ko: "제주올레 18코스", roman: "Jeju Olle 18 Koseu", en: "Jeju Olle Trail Route 18", zh: "济州偶来小路18路线",
    zone: "jeju", kind: "걷기", addressKo: "제주시 원도심 ~ 조천", lat: 33.5155, lng: 126.5390, mapQuery: "제주올레 18코스",
    blurbEn: "A coastal walking trail. Follow the blue and orange ribbons.",
    blurbZh: "沿海步行道，跟着蓝色和橙色丝带走就不会迷路。",
    tipKo: "파랑·주황 리본만 따라가면 길을 잃지 않아요. 일부 구간만 걸어도 좋아요.",
    free: true, indoor: false, stayMinutes: 180, englishSign: true,
    photo: { src: "/foreigner-spots/olle.jpg", author: "Teddy0408", license: "Public domain", sourceUrl: `${WIKI}Jeju_olle_road.JPG` },
  },
  {
    id: "geomunoreum", ko: "거문오름", roman: "Geomun Oreum", en: "Geomunoreum Volcanic Cone", zh: "拒文岳",
    zone: "east", kind: "오름·산", addressKo: "제주시 조천읍 선흘리", lat: 33.4547, lng: 126.7192, mapQuery: "거문오름",
    blurbEn: "A UNESCO volcanic cone visited on guided walks only.",
    blurbZh: "联合国教科文组织认定的火山锥，只能跟随讲解员参观。",
    tipKo: "하루 입장 인원이 정해져 있어 미리 예약해야 해요. 안내원과 함께 걸어요.",
    free: false, indoor: false, stayMinutes: 150, englishSign: false,
    photo: { src: "/foreigner-spots/geomunoreum.jpg", author: "강동희", license: "Public domain", sourceUrl: `${WIKI}Geomunoreum.jpg` },
  },
  {
    id: "haenyeo", ko: "제주해녀박물관", roman: "Jeju Haenyeo Bangmulgwan", en: "Jeju Haenyeo Museum", zh: "济州海女博物馆",
    zone: "east", kind: "문화", addressKo: "제주시 구좌읍 하도리", lat: 33.5229, lng: 126.8622, mapQuery: "제주해녀박물관",
    blurbEn: "The story of Jeju's women free-divers, a UNESCO intangible heritage.",
    blurbZh: "济州女性潜水员“海女”的故事，联合国教科文组织非物质文化遗产。",
    tipKo: "숨을 참고 바다에 들어가는 해녀 이야기를 볼 수 있어요. 실내 전시예요.",
    free: false, indoor: true, stayMinutes: 60, englishSign: true,
    // 박물관 사진이 아니라 제주시에 있는 해녀상 사진입니다(박물관의 CC0 사진을 찾지 못해 대신 씀).
    photo: { src: "/foreigner-spots/haenyeo.jpg", author: "Bernard Gagnon", license: "CC0", sourceUrl: `${WIKI}Statue_of_Haenyeo.jpg` },
  },
];

/** 권역별로 고르기. 권역 그림(ZoneMap)에서 구역을 눌렀을 때 쓰려고 둡니다. */
export function spotsInZone(spots: ForeignerSpot[], zone: ZoneId): ForeignerSpot[] {
  return spots.filter((spot) => spot.zone === zone);
}

/** 비 오는 날 갈 곳(실내)만. */
export function rainyDaySpots(spots: ForeignerSpot[]): ForeignerSpot[] {
  return spots.filter((spot) => spot.indoor);
}

/** 사진 아래에 붙일 출처 한 줄. 예: "Bernard Gagnon · CC0" */
export function photoCredit(photo: SpotPhoto): string {
  return `${photo.author} · ${photo.license}`;
}

// ---------- 화면(사진 카드)에서 쓰는 계산 ----------

/** 권역 id → 서버가 쓰는 한글 권역 이름(/meta 의 areas 와 같음) */
export const ZONE_AREA: Record<ZoneId, string> = { jeju: "제주시", seogwipo: "서귀포시", east: "동부", west: "서부" };

/** 사진 카드 위 칩. "전체" 다음은 서버의 권역 이름 그대로. */
export const AREA_FILTERS = ["전체", "제주시", "서귀포시", "동부", "서부"] as const;
export type AreaFilter = (typeof AREA_FILTERS)[number];

/**
 * 서버에 닿지 못했을 때 보여 줄 내장 샘플. 이 파일의 20곳을 서버 응답 모양으로 바꿉니다.
 * (서버의 seed_foreigner_spots.sql 도 이 파일에서 만들어서 내용이 같습니다)
 */
export function sampleAsDto(spots: ForeignerSpot[]): ForeignerSpotDto[] {
  return spots.map((spot, index) => ({
    id: index + 1,
    slug: spot.id,
    ko: spot.ko,
    roman: spot.roman,
    en: spot.en,
    zh: spot.zh,
    area: ZONE_AREA[spot.zone],
    kind: spot.kind,
    address: spot.addressKo,
    lat: spot.lat,
    lng: spot.lng,
    map_query: spot.mapQuery,
    blurb_en: spot.blurbEn,
    blurb_zh: spot.blurbZh,
    tip_ko: spot.tipKo,
    free: spot.free,
    indoor: spot.indoor,
    stay_minutes: spot.stayMinutes,
    english_sign: spot.englishSign,
    image_url: spot.photo.src,
    image_credit: photoCredit(spot.photo),
    image_source_url: spot.photo.sourceUrl,
  }));
}

/** 칩으로 고른 권역만 남깁니다. "전체"면 모두. */
export function filterByArea(spots: ForeignerSpotDto[], area: AreaFilter): ForeignerSpotDto[] {
  return area === "전체" ? spots : spots.filter((spot) => spot.area === area);
}

/** 칩 옆 개수 */
export function countByArea(spots: ForeignerSpotDto[]): Record<AreaFilter, number> {
  const counts = Object.fromEntries(AREA_FILTERS.map((area) => [area, 0])) as Record<AreaFilter, number>;
  counts["전체"] = spots.length;
  for (const spot of spots) {
    if (spot.area in counts) counts[spot.area as AreaFilter] += 1;
  }
  return counts;
}

/** 머무는 시간 표시. 90 → "약 1시간 30분", 40 → "약 40분", 120 → "약 2시간" */
export function stayLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `약 ${rest}분`;
  return rest === 0 ? `약 ${hours}시간` : `약 ${hours}시간 ${rest}분`;
}
