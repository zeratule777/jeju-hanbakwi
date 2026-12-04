// 외국인 여행자에게 소개할 제주 향토 음식 14가지.
//
// 왜 '소리 나는 대로'인가: 몸국을 "body soup"처럼 글자대로 옮기면 무슨 음식인지 오히려 알 수 없고,
// 식당에서 그 이름으로 주문할 수도 없습니다. 그래서 이름은 각 언어로 '몸국'이 들리는 소리를 적고,
// 무엇으로 만든 음식인지는 사진을 누르면 나오는 '주요 재료'로 설명합니다.
//
// - 영어는 로마자 표기(국어의 로마자 표기법), 일본어는 가타카나, 중국어는 소리가 비슷한 한자로 적었습니다.
//   중국어 한자 표기는 정해진 규칙이 없어 원어민 검토가 필요합니다(docs/CHECKLIST.md ⏳).
// - 대표 사진은 위키미디어 공용 공개 사진(처음 10가지)과 한국관광공사 포토코리아 사진(뒤에 더한 4가지, 공공누리 제1유형)입니다. 모두 가로 960px 로 줄이기만 함.
//   (흑돼지구이는 구운 흑돼지 사진을 찾지 못해 넣지 않았습니다. 고사리육개장 · 꿩메밀국수도 사진이 없어 뺐습니다.)
//   CC BY · CC BY-SA 는 저작자 표시가 의무라 카드마다 저작자와 원본 주소를 보여 줍니다(docs/photo-credits.md).
// - 갤러리(대표 사진 다음으로 넘겨 볼 사진)는 그 음식 사진이 더 있는 음식에만 둡니다(1~4장).
//   한국관광공사 포토코리아(공공누리 제1유형, 가로 960px 로 줄임) · 위키미디어 · TourAPI 음식점 사진(제3유형 — 변경 금지라 받은 그대로).
// - 지금은 화면(웹)에만 둔 샘플입니다. 양식과 배치를 정한 뒤 서버(api/)로 옮길지 정합니다.
import type { PageLang, Translated } from "./i18n/lang";
import type { GalleryItem } from "./spotGallery";

/** 음식 갈래(한글). 화면 언어 이름은 lib/i18n 의 foods.kinds 에 있습니다. */
export type FoodKind = "국" | "국수" | "고기" | "생선" | "죽" | "물회" | "떡";

// 화면은 '언제 먹나'로 줄을 나누고, 줄 안에서는 처음 먹기 쉬운 음식부터 보여 줍니다.
// 열 가지를 일곱 갈래(국 · 국수 …)로 나누면 한 칸에 한두 개뿐이라 고르는 데 도움이 되지 않았고,
// 외국인 여행자가 실제로 묻는 건 "언제 먹지?", "내가 먹을 수 있을까?", "피해야 할 게 들었나?" 셋이기 때문입니다.

/** 언제 먹나: 아침 · 속 편하게 / 한 끼 / 함께 나눠 · 저녁 / 간식 · 선물 (화면의 줄 순서) */
export const FOOD_WHENS = ["morning", "meal", "share", "snack"] as const;
export type FoodWhen = (typeof FOOD_WHENS)[number];

/** 도전 단계: 1 처음이라면(맵지 않고 익숙한 맛) · 2 익숙해지면 · 3 모험(바다풀 · 날것 · 뼈째) */
export type FoodLevel = 1 | 2 | 3;

/** 먹기 전에 알아 둘 표시. 매운 정도 · 날것 여부는 식당마다 조금씩 달라 '보통 그렇다'는 뜻입니다. */
export const FOOD_FLAGS = ["spicy", "raw", "pork", "seafood", "noMeat"] as const;
export type FoodFlag = (typeof FOOD_FLAGS)[number];

/** '빼고 보기'에 두는 표시(고기 · 해산물 없음은 빼는 조건이 아니라 안내라서 뺌) */
export const SKIPPABLE_FLAGS: FoodFlag[] = ["spicy", "raw", "pork", "seafood"];

export type FoodPhoto = {
  src: string; // web/public 기준 주소
  author: string;
  license: string; // 예: CC0, CC BY 4.0, CC BY-SA 3.0
  sourceUrl: string;
};

export type JejuFood = {
  id: string;
  ko: string; // 한글 이름(식당에서 보여 줄 이름)
  kind: FoodKind;
  when: FoodWhen;
  level: FoodLevel;
  flags: FoodFlag[];
  sounds: Translated; // 각 언어로 '소리 나는 대로' 적은 이름 — 뜻을 옮긴 이름이 아닙니다
  ingredients: Record<PageLang, string[]>; // 주요 재료(사진을 누르면 보임)
  photo: FoodPhoto;
  /** 대표 사진 다음으로 넘겨 볼 사진. 그 음식 사진을 더 찾지 못한 음식은 없음(대표 사진 한 장). */
  gallery?: FoodPhoto[];
};

const WIKI = "https://commons.wikimedia.org/wiki/File:";

export const JEJU_FOODS: JejuFood[] = [
  {
    id: "momguk", ko: "몸국", kind: "국",
    when: "meal", level: 3, flags: ["pork"], // 모자반은 바다풀이라 해산물(생선 · 조개) 표시를 붙이지 않음
    sounds: { en: "Momguk", zh: "莫姆古克", zht: "莫姆古克", ja: "モムグク" },
    ingredients: {
      ko: ["모자반(바다풀)", "돼지 뼈 · 고기 국물", "메밀가루"],
      en: ["Momjaban seaweed (sargassum)", "Pork bone broth", "Buckwheat flour"],
      zh: ["马尾藻（海藻）", "猪骨猪肉汤", "荞麦粉"],
      zht: ["馬尾藻（海藻）", "豬骨豬肉湯", "蕎麥粉"],
      ja: ["ホンダワラ（海藻）", "豚骨・豚肉のスープ", "そば粉"],
    },
    photo: { src: "/foreigner-foods/momguk.jpg", author: "공석배", license: "CC BY 4.0", sourceUrl: `${WIKI}%EC%8B%A0%EC%84%A4%EC%98%A4%EB%A6%84_%EB%AA%B8%EA%B5%AD.jpg` },
    gallery: [
      { src: "/foreigner-foods/momguk-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/70/2027470.jpg" },
      { src: "/foreigner-foods/momguk-2.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/68/2027468.jpg" },
      { src: "/foreigner-foods/momguk-3.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/64/1805764.jpg" },
      { src: "/foreigner-foods/momguk-4.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/63/1805763.jpg" },
    ],
  },
  {
    id: "gogi-guksu", ko: "고기국수", kind: "국수",
    when: "morning", level: 1, flags: ["pork"],
    sounds: { en: "Gogi-guksu", zh: "高基古克苏", zht: "高基古克蘇", ja: "コギグクス" },
    ingredients: {
      ko: ["삶은 돼지고기", "돼지 뼈 국물", "밀국수(중면)", "파"],
      en: ["Sliced boiled pork", "Pork bone broth", "Wheat noodles", "Green onion"],
      zh: ["白切猪肉", "猪骨汤", "小麦面条", "葱"],
      zht: ["白切豬肉", "豬骨湯", "小麥麵條", "蔥"],
      ja: ["ゆで豚", "豚骨スープ", "小麦麺", "ねぎ"],
    },
    photo: { src: "/foreigner-foods/gogi-guksu.jpg", author: "신동혁", license: "CC0", sourceUrl: `${WIKI}Gogi-guksu.jpg` },
    gallery: [
      { src: "/foreigner-foods/gogi-guksu-1.jpg", author: "황성훈", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/01/3052901.jpg" },
      { src: "/foreigner-foods/gogi-guksu-2.jpg", author: "한국관광공사 이경연", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/24/2609724.jpg" },
      { src: "/foreigner-foods/gogi-guksu-3.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/99/1861999.jpg" },
      { src: "/foreigner-foods/gogi-guksu-4.jpg", author: "한국관광공사 이경연", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/25/2609725.jpg" },
    ],
  },
  {
    id: "dombe-gogi", ko: "돔베고기", kind: "고기",
    when: "share", level: 2, flags: ["pork"],
    sounds: { en: "Dombe-gogi", zh: "多姆贝高基", zht: "多姆貝高基", ja: "トムベゴギ" },
    ingredients: {
      ko: ["삶은 돼지고기(나무 도마째 냄)", "멜젓(멸치젓) 찍어 먹기", "상추 · 쌈 채소"],
      en: ["Boiled pork, served on a wooden board", "Anchovy sauce (meljeot) for dipping", "Lettuce for wraps"],
      zh: ["水煮猪肉（放在木砧板上）", "鳀鱼酱（蘸着吃）", "生菜"],
      zht: ["水煮豬肉（放在木砧板上）", "鯷魚醬（沾著吃）", "生菜"],
      ja: ["ゆで豚（木のまな板ごと）", "カタクチイワシの塩辛（つけて食べる）", "サンチュ"],
    },
    photo: { src: "/foreigner-foods/dombe-gogi.jpg", author: "신동혁", license: "CC0", sourceUrl: `${WIKI}Dombe-gogi.jpg` },
    gallery: [
      { src: "/foreigner-foods/dombe-gogi-1.jpg", author: "한국관광공사", license: "공공누리 제3유형", sourceUrl: "https://tong.visitkorea.or.kr/cms/resource/66/2836966_image2_1.jpg" },
      { src: "/foreigner-foods/dombe-gogi-2.jpg", author: "한국관광공사", license: "공공누리 제3유형", sourceUrl: "https://tong.visitkorea.or.kr/cms/resource/67/2836967_image2_1.jpg" },
    ],
  },
  {
    id: "galchi-jorim", ko: "갈치조림", kind: "생선",
    when: "share", level: 2, flags: ["spicy", "seafood"],
    sounds: { en: "Galchi-jorim", zh: "卡尔奇乔林", zht: "卡爾奇喬林", ja: "カルチジョリム" },
    ingredients: {
      ko: ["갈치", "무", "감자", "고춧가루 양념"],
      en: ["Hairtail fish (galchi)", "Radish", "Potato", "Red chili sauce"],
      zh: ["带鱼", "白萝卜", "土豆", "辣椒酱料"],
      zht: ["白帶魚", "白蘿蔔", "馬鈴薯", "辣椒醬料"],
      ja: ["タチウオ", "大根", "じゃがいも", "唐辛子だれ"],
    },
    photo: { src: "/foreigner-foods/galchi-jorim.jpg", author: "세미짱", license: "CC BY 4.0", sourceUrl: `${WIKI}Galchi-jorim.jpg` },
    gallery: [
      { src: "/foreigner-foods/galchi-jorim-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/98/2814598.jpg" },
      { src: "/foreigner-foods/galchi-jorim-2.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/34/2010234.jpg" },
      { src: "/foreigner-foods/galchi-jorim-3.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/21/2704221.jpg" },
      { src: "/foreigner-foods/galchi-jorim-4.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/24/2704224.jpg" },
    ],
  },
  {
    id: "okdom-gui", ko: "옥돔구이", kind: "생선",
    when: "share", level: 1, flags: ["seafood"],
    sounds: { en: "Okdom-gui", zh: "奥克多姆古伊", zht: "奧克多姆古伊", ja: "オクトムグイ" },
    ingredients: {
      ko: ["옥돔(반건조)", "소금"],
      en: ["Red tilefish (okdom), half-dried", "Salt"],
      zh: ["方头鱼（半干）", "盐"],
      zht: ["馬頭魚（半乾）", "鹽"],
      ja: ["アマダイ（半干し）", "塩"],
    },
    photo: {
      src: "/foreigner-foods/okdom-gui.jpg", author: "아침꿀물 (Flickr)", license: "CC BY-SA 3.0",
      sourceUrl: `${WIKI}Korean_cuisine-Jeju_Island-Okdom_gui-Grilled_Tilefish-01.jpg`,
    },
    gallery: [
      { src: "/foreigner-foods/okdom-gui-1.jpg", author: "SEEMS (Flickr)", license: "CC BY-SA 3.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Korean_grilled_tile_fish-Okdom_gui-01.jpg" },
      { src: "/foreigner-foods/okdom-gui-2.jpg", author: "Korea.net (KOCIS)", license: "CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:KOCIS_Trip_to_Jeju_Island_and_Seoul_(6279277436).jpg" },
    ],
  },
  {
    id: "jeonbok-juk", ko: "전복죽", kind: "죽",
    when: "morning", level: 1, flags: ["seafood"],
    sounds: { en: "Jeonbok-juk", zh: "全博克珠克", zht: "全博克珠克", ja: "チョンボクチュク" },
    ingredients: {
      ko: ["전복", "쌀", "참기름", "전복 내장(초록빛을 냄)"],
      en: ["Abalone", "Rice", "Sesame oil", "Abalone innards (the green color)"],
      zh: ["鲍鱼", "大米", "香油", "鲍鱼内脏（让粥呈绿色）"],
      zht: ["鮑魚", "白米", "香油", "鮑魚內臟（讓粥呈綠色）"],
      ja: ["アワビ", "米", "ごま油", "アワビの肝（緑色のもと）"],
    },
    photo: { src: "/foreigner-foods/jeonbok-juk.jpg", author: "bryan... (Flickr)", license: "CC BY-SA 2.0", sourceUrl: `${WIKI}Jeonbok-juk.jpg` },
    gallery: [
      { src: "/foreigner-foods/jeonbok-juk-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/88/1923588.jpg" },
      { src: "/foreigner-foods/jeonbok-juk-2.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/91/1012991.jpg" },
      { src: "/foreigner-foods/jeonbok-juk-3.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/87/1923587.jpg" },
      { src: "/foreigner-foods/jeonbok-juk-4.jpg", author: "Sgroey", license: "CC BY-SA 4.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Korean_breakfast_abalone_porridge.jpg" },
    ],
  },
  {
    id: "jari-mulhoe", ko: "자리물회", kind: "물회",
    when: "meal", level: 3, flags: ["raw", "seafood", "spicy"],
    sounds: { en: "Jari-mulhoe", zh: "扎里木尔会", zht: "紮里木爾會", ja: "チャリムルフェ" },
    ingredients: {
      ko: ["자리돔(작은 생선, 날것)", "된장", "오이 · 채소", "식초 넣은 찬 국물"],
      en: ["Damselfish (jari), raw", "Soybean paste (doenjang)", "Cucumber and vegetables", "Cold broth with vinegar"],
      zh: ["雀鲷（小鱼，生的）", "大酱", "黄瓜和蔬菜", "加醋的冰汤"],
      zht: ["雀鯛（小魚，生的）", "大醬", "小黃瓜和蔬菜", "加醋的冰湯"],
      ja: ["スズメダイ（小魚・生）", "味噌（テンジャン）", "きゅうり・野菜", "酢入りの冷たいスープ"],
    },
    photo: {
      src: "/foreigner-foods/jari-mulhoe.jpg", author: "Tong-Seob Kim (Flickr)", license: "CC BY-SA 3.0",
      sourceUrl: `${WIKI}Korean_cuisine-Jeju-Jari_mulhoe-Sliced_raw_damselfish_with_spicy_sauce-01.jpg`,
    },
    gallery: [
      { src: "/foreigner-foods/jari-mulhoe-1.jpg", author: "김형찬", license: "CC BY 2.0 kr", sourceUrl: "https://commons.wikimedia.org/wiki/File:Jaridom-mulhoe.jpg" },
    ],
  },
  {
    id: "hanchi-mulhoe", ko: "한치물회", kind: "물회",
    when: "meal", level: 3, flags: ["raw", "seafood", "spicy"],
    sounds: { en: "Hanchi-mulhoe", zh: "韩奇木尔会", zht: "韓奇木爾會", ja: "ハンチムルフェ" },
    ingredients: {
      ko: ["한치(오징어, 날것)", "고추장 · 된장", "채소", "찬 국물"],
      en: ["Mitre squid (hanchi), raw", "Chili paste (gochujang)", "Vegetables", "Cold broth"],
      zh: ["剑尖枪乌贼（鱿鱼，生的）", "辣椒酱", "蔬菜", "冰汤"],
      zht: ["透抽（劍尖槍鎖管，生的）", "辣椒醬", "蔬菜", "冰湯"],
      ja: ["ケンサキイカ（生）", "コチュジャン", "野菜", "冷たいスープ"],
    },
    photo: {
      src: "/foreigner-foods/hanchi-mulhoe.jpg", author: "SEEMS (Flickr)", license: "CC BY-SA 3.0",
      sourceUrl: `${WIKI}Korean_cuisine-Hanchi_mulhoe-Sliced_raw_mitra_squid_and_vegetables_in_cold_and_spicy_soup-01.jpg`,
    },
  },
  {
    id: "bing-tteok", ko: "빙떡", kind: "떡",
    when: "snack", level: 2, flags: ["noMeat"],
    sounds: { en: "Bing-tteok", zh: "冰托克", zht: "冰托克", ja: "ピントック" },
    ingredients: {
      ko: ["메밀가루 부침(얇게)", "양념한 무채"],
      en: ["Thin buckwheat crepe", "Seasoned shredded radish"],
      zh: ["荞麦薄饼", "调味萝卜丝"],
      zht: ["蕎麥薄餅", "調味蘿蔔絲"],
      ja: ["そば粉の薄焼き", "味付けした大根の千切り"],
    },
    photo: {
      src: "/foreigner-foods/bing-tteok.jpg", author: "Tong-Seob Kim (Flickr)", license: "CC BY-SA 3.0",
      sourceUrl: `${WIKI}Korean_cuisine-Jeju_Island-Bingtteok-01.jpg`,
    },
  },
  {
    id: "omegi-tteok", ko: "오메기떡", kind: "떡",
    when: "snack", level: 1, flags: ["noMeat"],
    sounds: { en: "Omegi-tteok", zh: "欧梅基托克", zht: "歐梅基托克", ja: "オメギトック" },
    ingredients: {
      ko: ["차조(찰기 있는 좁쌀)", "쑥", "팥고물"],
      en: ["Sticky millet", "Mugwort", "Red bean coating"],
      zh: ["黏小米", "艾草", "红豆粉（裹在外面）"],
      zht: ["黏小米", "艾草", "紅豆粉（裹在外面）"],
      ja: ["もちあわ", "ヨモギ", "あずき（外側にまぶす）"],
    },
    photo: {
      src: "/foreigner-foods/omegi-tteok.jpg", author: "3hrAgency", license: "CC BY-SA 4.0",
      sourceUrl: `${WIKI}%EC%98%A4%EB%A9%94%EA%B8%B0%EB%96%A1_%EC%A0%95%EB%A9%B4.jpg`,
    },
    gallery: [
      { src: "/foreigner-foods/omegi-tteok-1.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/26/1940426.jpg" },
      { src: "/foreigner-foods/omegi-tteok-2.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/24/1940424.jpg" },
      { src: "/foreigner-foods/omegi-tteok-3.jpg", author: "Republic of Korea (Flickr)", license: "CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_11_(15741302010).jpg" },
      { src: "/foreigner-foods/omegi-tteok-4.jpg", author: "Republic of Korea (Flickr)", license: "CC BY-SA 2.0", sourceUrl: "https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_22_(15742851197).jpg" },
    ],
  },
  {
    id: "haemul-ttukbaegi", ko: "해물뚝배기", kind: "국",
    when: "meal", level: 1, flags: ["seafood"], // 된장 국물이라 맵지 않은 편 — 처음 먹는 해산물 음식으로 권함
    sounds: { en: "Haemul-ttukbaegi", zh: "海穆尔图克拜吉", zht: "海穆爾圖克拜吉", ja: "ヘムルトゥッペギ" },
    ingredients: {
      ko: ["전복 · 조개 · 새우 · 게", "된장 국물", "두부 · 채소"],
      en: ["Abalone, clams, shrimp and crab", "Soybean paste (doenjang) broth", "Tofu and vegetables"],
      zh: ["鲍鱼、蛤蜊、虾、蟹", "大酱汤底", "豆腐和蔬菜"],
      zht: ["鮑魚、蛤蜊、蝦、蟹", "大醬湯底", "豆腐和蔬菜"],
      ja: ["アワビ・貝・エビ・カニ", "テンジャン（韓国味噌）のスープ", "豆腐・野菜"],
    },
    photo: { src: "/foreigner-foods/haemul-ttukbaegi.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/73/1805773.jpg" },
    gallery: [
      { src: "/foreigner-foods/haemul-ttukbaegi-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/99/2005099.jpg" },
      { src: "/foreigner-foods/haemul-ttukbaegi-2.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/96/2005096.jpg" },
      { src: "/foreigner-foods/haemul-ttukbaegi-3.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/69/1940369.jpg" },
      { src: "/foreigner-foods/haemul-ttukbaegi-4.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/68/1940368.jpg" },
    ],
  },
  {
    id: "bomal-kalguksu", ko: "보말칼국수", kind: "국수",
    when: "meal", level: 2, flags: ["seafood"],
    sounds: { en: "Bomal-kalguksu", zh: "博马尔卡尔古克苏", zht: "博馬爾卡爾古克蘇", ja: "ボマルカルグクス" },
    ingredients: {
      ko: ["보말(작은 바다 고둥)", "칼국수 면", "보말 내장으로 낸 초록빛 국물", "김가루"],
      en: ["Bomal (small sea snails)", "Knife-cut noodles (kalguksu)", "Green broth made from the snails", "Crumbled seaweed (gim)"],
      zh: ["小海螺", "刀切面", "用海螺内脏熬的绿色汤", "海苔碎"],
      zht: ["小海螺", "刀切麵", "用海螺內臟熬的綠色湯", "海苔碎"],
      ja: ["ボマル（小さな巻貝）", "カルグクス（手打ちの麺）", "巻貝のわたで緑色になったスープ", "刻み海苔"],
    },
    photo: { src: "/foreigner-foods/bomal-kalguksu.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/56/1940356.jpg" },
    gallery: [
      { src: "/foreigner-foods/bomal-kalguksu-1.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/53/1940353.jpg" },
    ],
  },
  {
    id: "seonge-miyeokguk", ko: "성게미역국", kind: "국",
    when: "morning", level: 2, flags: ["seafood"],
    sounds: { en: "Seongge-miyeokguk", zh: "松格米约克古克", zht: "松格米約克古克", ja: "ソンゲミヨックク" },
    ingredients: {
      ko: ["성게알", "미역", "참기름 맑은 국물"],
      en: ["Sea urchin roe", "Seaweed (miyeok)", "Clear broth with sesame oil"],
      zh: ["海胆", "裙带菜", "香油清汤"],
      zht: ["海膽", "裙帶菜", "香油清湯"],
      ja: ["ウニ", "ワカメ", "ごま油の澄んだスープ"],
    },
    photo: { src: "/foreigner-foods/seonge-miyeokguk.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/04/2814604.jpg" },
    gallery: [
      { src: "/foreigner-foods/seonge-miyeokguk-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/05/2814605.jpg" },
    ],
  },
  {
    id: "godeungeo-hoe", ko: "고등어회", kind: "생선",
    when: "share", level: 3, flags: ["raw", "seafood"], // 고등어는 금방 상해 회는 제주처럼 바다 가까운 곳에서 주로 먹습니다
    sounds: { en: "Godeungeo-hoe", zh: "高登俄会", zht: "高登俄會", ja: "コドゥンオフェ" },
    ingredients: {
      ko: ["고등어(날것, 얇게 썬 것)", "김 · 양념밥에 싸 먹기", "초고추장 · 간장"],
      en: ["Raw mackerel, thinly sliced", "Wrapped in seaweed with seasoned rice", "Chili-vinegar or soy dipping sauce"],
      zh: ["生鲭鱼片", "用海苔包调味饭吃", "醋辣酱或酱油"],
      zht: ["生鯖魚片", "用海苔包調味飯吃", "醋辣醬或醬油"],
      ja: ["生のサバ（薄切り）", "海苔と味付けご飯で包む", "酢コチュジャンや醤油"],
    },
    photo: { src: "/foreigner-foods/godeungeo-hoe.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/96/2704296.jpg" },
    gallery: [
      { src: "/foreigner-foods/godeungeo-hoe-1.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/85/2704285.jpg" },
      { src: "/foreigner-foods/godeungeo-hoe-2.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/98/2704298.jpg" },
      { src: "/foreigner-foods/godeungeo-hoe-3.jpg", author: "한국관광공사 이범수", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/68/2704268.jpg" },
      { src: "/foreigner-foods/godeungeo-hoe-4.jpg", author: "한국관광공사 김지호", license: "공공누리 제1유형", sourceUrl: "https://tong.visitkorea.or.kr/cms2/website/83/2704283.jpg" },
    ],
  },
];

/** 화면 언어의 주요 재료. 혹시 그 언어가 비어 있으면 영어 → 한국어 순으로 대신합니다. */
export function foodIngredients(food: JejuFood, lang: PageLang): string[] {
  for (const key of [lang, "en", "ko"] as PageLang[]) {
    if (food.ingredients[key]?.length) return food.ingredients[key];
  }
  return [];
}

/** 사진 아래 저작자 표시 한 줄. 예: "공석배 · CC BY 4.0" */
export function photoCredit(photo: FoodPhoto): string {
  return `${photo.author} · ${photo.license}`;
}

/** 사진 갤러리에 넘길 목록: 대표 사진 맨 앞, 그다음 갤러리. 사진마다 출처가 달라 함께 들고 갑니다. */
export function foodGalleryItems(food: JejuFood): GalleryItem[] {
  return [food.photo, ...(food.gallery ?? [])].map((photo) => ({ src: photo.src, credit: photoCredit(photo), sourceUrl: photo.sourceUrl }));
}

/** '언제 먹나' 줄로 나누고, 줄 안은 쉬운 단계부터(같은 단계는 원래 순서). 음식이 없는 줄은 뺍니다. */
export function foodRows(foods: JejuFood[]): { when: FoodWhen; foods: JejuFood[] }[] {
  return FOOD_WHENS.map((when) => ({
    when,
    foods: foods.filter((food) => food.when === when).sort((a, b) => a.level - b.level), // sort 는 같은 값의 순서를 지킵니다
  })).filter((row) => row.foods.length > 0);
}

/** '빼고 보기'로 고른 표시가 하나라도 있으면 흐리게 보일 음식 */
export function isSkipped(food: JejuFood, skipped: ReadonlySet<FoodFlag>): boolean {
  return food.flags.some((flag) => skipped.has(flag));
}

/** 표시 하나를 켜고 끕니다(새 Set 을 돌려줘 React 상태로 바로 씀). */
export function toggleFlag(skipped: ReadonlySet<FoodFlag>, flag: FoodFlag): Set<FoodFlag> {
  const next = new Set(skipped);
  if (next.has(flag)) next.delete(flag);
  else next.add(flag);
  return next;
}
