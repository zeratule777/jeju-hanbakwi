// 제주 네 권역과 권역별 추천 명소. '네 권역 그림'에서 구역을 누르면 이 목록을 보여 줍니다.
// 그림 속 위치(x, y)는 실제 지도가 아니라 방향 감각을 잡아 주는 대략값입니다.

export type ZoneId = "jeju" | "seogwipo" | "east" | "west";

export type ZoneSpot = {
  ko: string;
  en: string;
  zh: string; // 중국어(간체)
  ja: string; // 일본어
  zht: string; // 중국어(번체)
  kind: string; // 바다 · 오름 · 시장 같은 짧은 분류
  tip: string; // 외국인 여행자에게 주는 한마디
  mapQuery: string; // 구글 지도에서 찾을 이름
};

export type Zone = {
  id: ZoneId;
  name: string;
  en: string;
  zh: string; // 중국어(간체)
  ja: string; // 일본어
  zht: string; // 중국어(번체)
  lead: string; // 이 권역을 한 줄로
  color: string; // globals.css 토큰(CSS 변수)
  label: { x: number; y: number }; // 그림 속 이름 위치
  spots: ZoneSpot[];
};

export const ZONES: Zone[] = [
  {
    id: "jeju",
    name: "제주시",
    en: "Jeju City · North", zh: "济州市 · 北部", ja: "済州市 · 北部", zht: "濟州市 · 北部",
    lead: "공항이 있는 북쪽 도시. 첫날과 마지막 날에 둘러보기 좋아요.",
    color: "var(--color-primary)",
    label: { x: 300, y: 70 },
    spots: [
      { ko: "동문재래시장", en: "Dongmun Market", zh: "东门市场", ja: "東門市場", zht: "東門市場", kind: "시장", tip: "감귤과 먹거리가 가득해요. 손으로 가리켜 주문해도 괜찮아요.", mapQuery: "제주 동문재래시장" },
      { ko: "용두암", en: "Yongduam Rock", zh: "龙头岩", ja: "龍頭岩", zht: "龍頭岩", kind: "바위 해안", tip: "용 머리를 닮은 바위예요. 공항에서 가까워 잠깐 들르기 좋아요.", mapQuery: "용두암" },
      { ko: "이호테우해변", en: "Iho Tewoo Beach", zh: "梨湖木马海水浴场", ja: "梨湖テウ海水浴場", zht: "梨湖木馬海水浴場", kind: "바다", tip: "말 모양 등대 두 개가 있는 해변이에요. 노을 무렵이 예뻐요.", mapQuery: "이호테우해변" },
      { ko: "국립제주박물관", en: "Jeju National Museum", zh: "国立济州博物馆", ja: "国立済州博物館", zht: "國立濟州博物館", kind: "박물관", tip: "제주의 역사와 문화를 한 번에 볼 수 있어요. 비 오는 날 추천.", mapQuery: "국립제주박물관" },
    ],
  },
  {
    id: "seogwipo",
    name: "서귀포시",
    en: "Seogwipo · South", zh: "西归浦市 · 南部", ja: "西帰浦市 · 南部", zht: "西歸浦市 · 南部",
    lead: "따뜻한 남쪽 바다. 폭포와 해안 산책길이 모여 있어요.",
    color: "var(--color-secondary)",
    label: { x: 300, y: 252 },
    spots: [
      { ko: "천지연폭포", en: "Cheonjiyeon Waterfall", zh: "天地渊瀑布", ja: "天地淵瀑布", zht: "天地淵瀑布", kind: "폭포", tip: "주차장에서 평평한 길로 걸어갈 수 있어요. 저녁에는 불이 켜져요.", mapQuery: "천지연폭포" },
      { ko: "정방폭포", en: "Jeongbang Waterfall", zh: "正房瀑布", ja: "正房瀑布", zht: "正房瀑布", kind: "폭포", tip: "바다로 바로 떨어지는 폭포예요. 계단을 내려가야 해요.", mapQuery: "정방폭포" },
      { ko: "외돌개", en: "Oedolgae Rock", zh: "外石阁", ja: "ウェドルゲ", zht: "外石閣", kind: "바위 해안", tip: "바다 위에 홀로 선 바위예요. 올레길 7코스가 이어져요.", mapQuery: "외돌개" },
      { ko: "서귀포매일올레시장", en: "Seogwipo Olle Market", zh: "西归浦每日偶来市场", ja: "西帰浦毎日オルレ市場", zht: "西歸浦每日偶來市場", kind: "시장", tip: "지붕이 있는 시장이라 비 오는 날에도 둘러보기 좋아요.", mapQuery: "서귀포매일올레시장" },
    ],
  },
  {
    id: "east",
    name: "동부",
    en: "East", zh: "东部", ja: "東部", zht: "東部",
    lead: "해돋이와 섬 여행의 동쪽. 이른 아침에 출발하면 좋아요.",
    color: "var(--color-primary-dark)",
    label: { x: 492, y: 156 },
    spots: [
      { ko: "성산일출봉", en: "Seongsan Ilchulbong (Sunrise Peak)", zh: "城山日出峰", ja: "城山日出峰", zht: "城山日出峰", kind: "오름", tip: "해 뜨기 한 시간 전에 출발하세요. 정상까지 계단이 이어져요.", mapQuery: "성산일출봉" },
      { ko: "우도", en: "Udo Island", zh: "牛岛", ja: "牛島", zht: "牛島", kind: "섬", tip: "성산항에서 배를 타요. 바람이 세면 배가 쉬는 날이 있어요.", mapQuery: "우도" },
      { ko: "섭지코지", en: "Seopjikoji", zh: "涉地可支", ja: "ソプチコジ", zht: "涉地可支", kind: "바위 해안", tip: "바다를 끼고 걷는 평평한 산책길이에요. 성산일출봉이 함께 보여요.", mapQuery: "섭지코지" },
      { ko: "만장굴", en: "Manjanggul Lava Tube", zh: "万丈窟", ja: "万丈窟", zht: "萬丈窟", kind: "동굴", tip: "용암이 흘러 만든 동굴이에요. 안은 서늘하니 겉옷을 챙기세요.", mapQuery: "만장굴" },
    ],
  },
  {
    id: "west",
    name: "서부",
    en: "West", zh: "西部", ja: "西部", zht: "西部",
    lead: "에메랄드빛 바다와 노을의 서쪽. 오후에 가면 좋아요.",
    color: "var(--color-secondary)",
    label: { x: 108, y: 156 },
    spots: [
      { ko: "협재해수욕장", en: "Hyeopjae Beach", zh: "挟才海水浴场", ja: "挟才海水浴場", zht: "挾才海水浴場", kind: "바다", tip: "얕은 바다 건너로 비양도 섬이 보여요.", mapQuery: "협재해수욕장" },
      { ko: "한림공원", en: "Hallim Park", zh: "翰林公园", ja: "翰林公園", zht: "翰林公園", kind: "공원", tip: "정원과 용암 동굴을 함께 볼 수 있어요. 협재 바로 앞이에요.", mapQuery: "한림공원" },
      { ko: "새별오름", en: "Saebyeol Oreum", zh: "晓星岳", ja: "セビョルオルム", zht: "曉星岳", kind: "오름", tip: "'오름'은 작은 화산 언덕이에요. 해 질 녘 풍경이 유명해요.", mapQuery: "새별오름" },
      { ko: "오설록 티뮤지엄", en: "O'sulloc Tea Museum", zh: "O'sulloc 茶博物馆", ja: "オソルロク ティーミュージアム", zht: "O'sulloc 茶博物館", kind: "차밭", tip: "넓은 녹차밭과 녹차 디저트가 있어요. 실내라 비 오는 날도 좋아요.", mapQuery: "오설록 티뮤지엄" },
    ],
  },
];

/** id 로 권역을 찾습니다. 모르는 id 면 null (화면은 '구역을 눌러 보세요' 안내를 보여 줌). */
export function findZone(zones: Zone[], id: ZoneId | null): Zone | null {
  if (!id) return null;
  return zones.find((zone) => zone.id === id) ?? null;
}

/** 같은 구역을 다시 누르면 선택을 풀고, 다른 구역이면 그 구역을 고릅니다. */
export function toggleZone(current: ZoneId | null, next: ZoneId): ZoneId | null {
  return current === next ? null : next;
}
