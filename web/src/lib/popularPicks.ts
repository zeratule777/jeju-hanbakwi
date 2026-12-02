// 언어별 화면의 '이 나라(언어권) 여행자에게 인기' 추천.
// 번역이 아니라 언어권마다 따로 고른 내용이라, 문구도 그 언어로 이 파일에 함께 둡니다.
//
// 근거 (2026-12-01 조사, docs/CHECKLIST.md):
//   - 제주관광공사 '해외 소셜로 보는 제주 관심 콘텐츠' 음식 · 체험 보고서 (2023.6~2025.5, 일본 · 대만 · 싱가포르 · 베트남 SNS)
//     대만: 해녀 체험(드라마 방영 뒤 급증) · 커피 · 케이크 · 귤 / 일본: 승마 체험 · 흑돼지 / 공통: 흑돼지 · 귤 · 트레킹
//   - 중국 본토: 개별 여행 · 사진 명소 · 동네 맛집 · 시내 쇼핑으로 이동 (보도 · 마케팅 업체 분석, 근거 약함)
//   - 영어권: 올레길(영어 안내 걷기 프로그램) · 한라산 하이킹 (해외 여행 기사, 근거 약함)
// 'SNS 에서 많이 언급된 것'이지 방문 순위가 아니므로, 화면에도 그렇게 밝힙니다.
import { FOREIGNER_SPOTS, type ForeignerSpot } from "./foreignerSpots";
import type { ForeignLang } from "./i18n/lang";

export type PickKind = "place" | "food" | "experience";

export type PopularPick = {
  id: string;
  kind: PickKind;
  /** 명소 20곳 가운데 하나면 그 id (사진 · 한글 이름을 거기서 가져옴). 없으면 아래 ko · mapQuery 를 씀 */
  spotId?: string;
  ko?: string; // 기사님께 보여 줄 한글 이름 (spotId 가 없을 때)
  local: string; // 그 언어로 된 이름
  mapQuery: string; // 구글 지도에서 찾을 이름
  reason: string; // 왜 이 언어권 여행자에게 인기인지 (그 언어로)
  tags: string[]; // 사진을 못 불러올 때 대체 그림 색을 고르는 데 씀 (바다 · 오름 · 숲 …)
  /** 명소 20곳에 없는 체험 · 음식의 사진 (명소면 명소 사진을 씀). 출처는 docs/photo-credits.md */
  photo?: PickPhoto;
};

export type PickPhoto = {
  src: string; // web/public 기준 주소
  author: string;
  license: string;
  sourceUrl: string;
};

const WIKI = "https://commons.wikimedia.org/wiki/File:";
// 세 사진 모두 위키미디어 공용의 CC0 사진입니다.
// 흑돼지 사진은 '제주 흑돼지'라고 적힌 공개 사진을 찾지 못해, 흑돼지 거리에서 먹는 것과 같은 두툼한 돼지고기 숯불구이 사진을 씁니다.
const AEWOL_PHOTO: PickPhoto = { src: "/popular-picks/aewol-coast.jpg", author: "Jeong seolah", license: "CC0", sourceUrl: `${WIKI}Aewol_in_Jeju.jpg` };
const PORK_PHOTO: PickPhoto = { src: "/popular-picks/pork-bbq.jpg", author: "eommina", license: "CC0", sourceUrl: `${WIKI}Korean_BBQ.jpg` };
const HORSE_PHOTO: PickPhoto = { src: "/popular-picks/jeju-horse.jpg", author: "MOON YOUNG GUN", license: "CC0", sourceUrl: `${WIKI}Jeju_horse_2.jpg` };

export type PopularSection = {
  title: string;
  short: string; // 바로 가기 칩 이름
  lead: string;
  source: string; // 근거 한 줄 (그 언어)
  kinds: Record<PickKind, string>;
  picks: PopularPick[];
};

export const POPULAR: Record<ForeignLang, PopularSection> = {
  en: {
    title: "Popular with English-speaking travelers",
    short: "Popular picks",
    lead: "Hikers love Jeju. These walks and peaks come up again and again in English travel guides.",
    source: "Based on English travel guides and social media mentions, not a visitor ranking.",
    kinds: { place: "Place", food: "Food", experience: "Experience" },
    picks: [
      { id: "en-olle", kind: "place", spotId: "olle18", local: "Jeju Olle Trail", mapQuery: "제주올레 18코스", reason: "Jeju's famous coastal walking trail. There are English-guided walks for first-timers.", tags: ["걷기"] },
      { id: "en-hallasan", kind: "place", spotId: "hallasan", local: "Hallasan Mountain", mapQuery: "한라산국립공원", reason: "South Korea's highest peak — the big hike of the trip. Book the summit trail online.", tags: ["오름"] },
      { id: "en-geomun", kind: "place", spotId: "geomunoreum", local: "Geomunoreum", mapQuery: "거문오름", reason: "A UNESCO World Heritage volcanic cone, visited on guided walks only.", tags: ["오름"] },
      { id: "en-seongsan", kind: "place", spotId: "seongsan", local: "Seongsan Sunrise Peak", mapQuery: "성산일출봉", reason: "Another UNESCO site. A short, steep climb with a sunrise view over the crater.", tags: ["오름"] },
    ],
  },
  zh: {
    title: "中国游客喜欢的济州",
    short: "人气推荐",
    lead: "越来越多中国游客选择自由行：拍美照、逛市场、找当地小店。",
    source: "根据新闻报道和社交媒体讨论整理，不是游客人数排名。",
    kinds: { place: "景点", food: "美食", experience: "体验" },
    picks: [
      { id: "zh-seongsan", kind: "place", spotId: "seongsan", local: "城山日出峰", mapQuery: "성산일출봉", reason: "济州最有代表性的拍照地，日出时最美。", tags: ["오름"] },
      { id: "zh-yongmeori", kind: "place", spotId: "yongmeori", local: "龙头海岸", mapQuery: "용머리해안", reason: "层层砂岩悬崖，很出片。涨潮或浪大时会关闭，出发前要确认。", tags: ["바다"] },
      { id: "zh-hamdeok", kind: "place", spotId: "hamdeok", local: "咸德海水浴场", mapQuery: "함덕해수욕장", reason: "翡翠色的浅海，离济州市近，适合拍照和散步。", tags: ["바다"] },
      { id: "zh-dongmun", kind: "food", spotId: "dongmun", local: "东门传统市场", mapQuery: "제주 동문재래시장", reason: "橘子、小吃和夜市一次逛完，也适合买伴手礼。", tags: ["시장"] },
    ],
  },
  zht: {
    title: "台灣・香港旅客喜歡的濟州",
    short: "人氣推薦",
    lead: "韓劇《苦盡柑來遇見你》播出後，海女和濟州的生活風景特別受歡迎。咖啡、蛋糕和橘子也常被提到。",
    source: "根據濟州觀光公社的海外社群分析（2023–2025）整理，是社群討論多的內容，不是遊客人數排名。",
    kinds: { place: "景點", food: "美食", experience: "體驗" },
    picks: [
      { id: "zht-haenyeo", kind: "experience", spotId: "haenyeo", local: "濟州海女博物館", mapQuery: "제주해녀박물관", reason: "韓劇播出後，「海女體驗」的討論大幅增加。先在這裡認識海女的故事。", tags: ["바다"] },
      { id: "zht-cafe", kind: "food", ko: "애월 카페거리", local: "涯月咖啡街", mapQuery: "애월 카페거리", reason: "咖啡和蛋糕是台灣旅客最常提到的濟州美食。可以邊看海邊喝咖啡。", tags: ["바다"], photo: AEWOL_PHOTO },
      { id: "zht-dongmun", kind: "food", spotId: "dongmun", local: "東門傳統市場", mapQuery: "제주 동문재래시장", reason: "濟州橘子在「旅行」話題中最常被提到，在市場可以買到新鮮的橘子和橘子甜點。", tags: ["시장"] },
      { id: "zht-pork", kind: "food", ko: "흑돼지 거리", local: "黑豬肉一條街", mapQuery: "Black Pork Street Jeju", reason: "濟州黑豬肉是各國旅客都愛提的美食。", tags: [], photo: PORK_PHOTO },
    ],
  },
  ja: {
    title: "日本の旅行者に人気の済州",
    short: "人気スポット",
    lead: "日本のSNSでは乗馬体験が特に話題です。食べ物は芸能人が紹介したお店の影響が大きいようです。",
    source: "済州観光公社の海外SNS分析（2023〜2025年）をもとにまとめた、話題の多い内容です。訪問者数のランキングではありません。",
    kinds: { place: "スポット", food: "グルメ", experience: "体験" },
    picks: [
      { id: "ja-horse", kind: "experience", ko: "제주 승마체험", local: "乗馬体験", mapQuery: "제주 승마체험", reason: "日本のSNSで最も話題になった済州の体験。済州は昔から馬の島です。", tags: ["오름"], photo: HORSE_PHOTO },
      { id: "ja-pork", kind: "food", ko: "흑돼지 거리", local: "黒豚焼肉通り", mapQuery: "Black Pork Street Jeju", reason: "済州の黒豚は国を問わず一番人気のグルメ。夕食にどうぞ。", tags: [], photo: PORK_PHOTO },
      { id: "ja-geomun", kind: "place", spotId: "geomunoreum", local: "拒文オルム", mapQuery: "거문오름", reason: "トレッキングはどの国でも人気。ガイドと歩くユネスコ世界遺産の火山です。", tags: ["오름"] },
      { id: "ja-bijarim", kind: "place", spotId: "bijarim", local: "榧子林", mapQuery: "비자림", reason: "日陰が多く歩きやすい森。のんびり散策したい人に。", tags: ["숲"] },
    ],
  },
};

/** 추천에 연결된 명소(사진 · 한글 이름). 명소 20곳에 없는 체험 · 음식이면 null */
export function pickSpot(pick: PopularPick): ForeignerSpot | null {
  return pick.spotId ? (FOREIGNER_SPOTS.find((spot) => spot.id === pick.spotId) ?? null) : null;
}

/** 카드 사진과 출처: 명소면 명소 사진, 아니면 추천에 붙인 사진. 둘 다 없으면 null(대체 그림) */
export function pickPhoto(pick: PopularPick): PickPhoto | null {
  const spot = pickSpot(pick);
  if (spot) return { src: spot.photo.src, author: spot.photo.author, license: spot.photo.license, sourceUrl: spot.photo.sourceUrl };
  return pick.photo ?? null;
}

/** 카드에 크게 쓸 한글 이름: 명소면 명소의 한글 이름, 아니면 pick.ko */
export function pickKoreanName(pick: PopularPick): string {
  return pickSpot(pick)?.ko ?? pick.ko ?? "";
}
