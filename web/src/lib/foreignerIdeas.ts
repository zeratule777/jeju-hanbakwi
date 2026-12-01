// 외국인 여행자 불편 개선 아이디어 화면의 내용과, 화면 없이 테스트할 수 있는 계산 함수.
// 1일차에는 서버가 없으므로 내용을 여기에 둡니다. 서버가 생기면 이 내용을 API 응답으로 옮깁니다.

/** 불편의 두 갈래: 말이 안 통함(language) · 길이 낯섦(geography) */
export type IdeaCategory = "language" | "geography";
export type IdeaFilter = "all" | IdeaCategory;

export const CATEGORY_LABEL: Record<IdeaFilter, string> = {
  all: "전체",
  language: "언어 장벽",
  geography: "낯선 지리",
};

/** 아이콘은 화면 쪽에서 고릅니다. 데이터에는 이름만 둡니다(데이터 파일이 화면 라이브러리에 묶이지 않게). */
export type IconKey = "show" | "menu" | "phrase" | "zones" | "landmark" | "safety";

export type Pain = { category: IdeaCategory; title: string; situation: string };

export type Idea = {
  id: string;
  category: IdeaCategory;
  icon: IconKey;
  title: string;
  problem: string;
  solution: string;
  how: string[];
};

export type ShowItem = { ko: string; roman: string; en: string; zh: string; ja: string; zht: string }; // zh: 중국어(간체), ja: 일본어, zht: 중국어(번체)

export const PAINS: Pain[] = [
  {
    category: "language",
    title: "메뉴판이 한글뿐이에요",
    situation: "사진 없는 메뉴판이 많고, 몸국·고기국수 같은 향토음식은 번역기도 뜻을 살리지 못해요.",
  },
  {
    category: "language",
    title: "목적지를 말로 전하기 어려워요",
    situation: "영어 이름과 한글 이름이 달라서, 택시 기사님과 서로 같은 곳을 말하는지 알기 어려워요.",
  },
  {
    category: "language",
    title: "안내판과 방송을 읽지 못해요",
    situation: "버스 정류장 안내, 탐방로 통제 공지처럼 꼭 알아야 할 정보가 한글 위주예요.",
  },
  {
    category: "geography",
    title: "늘 쓰던 지도 앱이 낯설어요",
    situation: "해외에서 쓰던 지도 앱은 한국에서 길찾기가 제한적이고, 국내 지도 앱은 한글 검색이 편해요.",
  },
  {
    category: "geography",
    title: "섬이 생각보다 커요",
    situation: "하루에 다 돌 수 있을 것 같지만, 제주시에서 서귀포시까지만 해도 차로 한 시간 안팎 걸려요.",
  },
  {
    category: "geography",
    title: "버스 간격이 길고 날씨가 빨리 바뀌어요",
    situation: "시골 노선은 버스를 오래 기다리고, 한라산·오름은 날씨에 따라 들어가지 못하는 날이 있어요.",
  },
];

export const IDEAS: Idea[] = [
  {
    id: "show-card",
    category: "language",
    icon: "show",
    title: "기사님께 보여주기 카드",
    problem: "발음이 통하지 않아 목적지를 전하지 못해요.",
    solution: "목적지의 한글 이름을 화면 가득 크게 띄워, 휴대폰을 보여 주기만 하면 되게 해요.",
    how: ["관광지 상세에 '기사님께 보여주기' 버튼", "한글 이름 + 소리 나는 대로 + 영어 뜻 세 줄", "아래에서 직접 체험해 볼 수 있어요"],
  },
  {
    id: "food-dictionary",
    category: "language",
    icon: "menu",
    title: "그림으로 보는 향토음식 사전",
    problem: "음식 이름을 번역해도 무슨 음식인지 알 수 없어요.",
    solution: "음식 사진과 쉬운 영어 설명, 재료 표시(돼지고기·해산물·매운맛)를 한 장에 보여 줘요.",
    how: ["메뉴판의 한글 이름으로 찾기", "못 먹는 재료를 고르면 경고 표시", "주문할 때 보여 줄 한마디 함께 제공"],
  },
  {
    id: "phrase-card",
    category: "language",
    icon: "phrase",
    title: "상황별 한마디 카드",
    problem: "번역기를 켜고 문장을 치기엔 상황이 급해요.",
    solution: "버스·식당·결제·도움 요청처럼 자주 겪는 상황의 한마디를 미리 골라 둬요.",
    how: ["한국어 문장 + 소리 나는 대로 + 영어 뜻", "누르면 크게 보여 주기", "인터넷이 없어도 열리게 저장"],
  },
  {
    id: "four-zones",
    category: "geography",
    icon: "zones",
    title: "네 권역으로 보는 제주",
    problem: "섬의 크기와 방향을 몰라 일정을 무리하게 짜요.",
    solution: "제주를 제주시(북)·서귀포시(남)·동부·서부 네 덩어리로 나눠, 하루에 한 권역씩 묶어 보여 줘요.",
    how: ["관광지 카드에 권역 색 표시", "같은 권역끼리 묶은 하루 일정 추천", "권역 사이 이동 시간 미리 안내"],
  },
  {
    id: "landmark-guide",
    category: "geography",
    icon: "landmark",
    title: "랜드마크 길 안내",
    problem: "도로명 주소와 낯선 지명만으로는 방향을 잡기 어려워요.",
    solution: "'한라산이 가운데, 바다를 따라 한 바퀴'처럼 눈에 보이는 기준으로 위치를 설명해요.",
    how: ["'공항에서 동쪽으로 해안도로'처럼 쉬운 길 설명", "다음 장소가 어느 쪽인지 방향 표시", "가까운 큰 랜드마크 함께 표시"],
  },
  {
    id: "before-you-go",
    category: "geography",
    icon: "safety",
    title: "출발 전 확인 카드",
    problem: "막차·통제·일몰처럼 현지 사람만 아는 정보를 놓쳐요.",
    solution: "출발 전에 꼭 볼 것을 한 장에 모아, 외국어로 알려 줘요.",
    how: ["막차 시간과 다음 버스까지 남은 시간", "한라산 탐방 통제, 해 지는 시각 알림", "관광통역안내 전화 1330 바로 걸기"],
  },
];

/**
 * 지도에 띄울 수 있는 장소. mapQuery 는 구글 지도에서 찾을 이름입니다.
 * 같은 이름이 여럿이면 '제주'를 붙이고, 한글로 못 찾는 곳은 영어 이름을 씁니다(브라우저에서 핀이 뜨는지 확인한 값).
 */
export type ShowPlace = ShowItem & { mapQuery: string };

/** 기사님께 보여 줄 목적지 예시 */
export const SHOW_PLACES: ShowPlace[] = [
  { ko: "제주국제공항", roman: "Jeju Gukje Gonghang", en: "Jeju International Airport", zh: "济州国际机场", ja: "済州国際空港", zht: "濟州國際機場", mapQuery: "제주국제공항" },
  { ko: "성산일출봉", roman: "Seongsan Ilchulbong", en: "Sunrise Peak", zh: "城山日出峰", ja: "城山日出峰", zht: "城山日出峰", mapQuery: "성산일출봉" },
  { ko: "협재해수욕장", roman: "Hyeopjae Haesuyokjang", en: "Hyeopjae Beach", zh: "挟才海水浴场", ja: "挟才海水浴場", zht: "挾才海水浴場", mapQuery: "협재해수욕장" },
  { ko: "동문재래시장", roman: "Dongmun Jaerae Sijang", en: "Dongmun Traditional Market", zh: "东门传统市场", ja: "東門在来市場", zht: "東門傳統市場", mapQuery: "제주 동문재래시장" },
  { ko: "천지연폭포", roman: "Cheonjiyeon Pokpo", en: "Cheonjiyeon Waterfall", zh: "天地渊瀑布", ja: "天地淵瀑布", zht: "天地淵瀑布", mapQuery: "천지연폭포" },
];

/** 낮(day) · 밤(night) */
export type DayPeriod = "day" | "night";
export const PERIOD_LABEL: Record<DayPeriod, string> = { day: "낮", night: "밤" };

export type TimeActivity = {
  id: string;
  period: DayPeriod;
  order: number; // 같은 낮·밤 안에서 이른 순서
  slot: string; // 시간대 이름
  hours: string; // 대략 몇 시쯤
  ko: string;
  en: string;
  zh: string; // 중국어(간체)
  ja: string; // 일본어
  zht: string; // 중국어(번체)
  zone: string;
  mapQuery: string;
  tip: string; // 외국인 여행자에게 주는 한마디
};

/** 낮과 밤, 시간대별로 즐길 거리. 시각은 계절에 따라 달라지는 대략값입니다. */
export const TIME_ACTIVITIES: TimeActivity[] = [
  {
    id: "sunrise", period: "day", order: 1, slot: "이른 아침", hours: "해 뜰 무렵",
    ko: "성산일출봉 해돋이", en: "Sunrise at Seongsan Ilchulbong", zh: "城山日出峰看日出", ja: "城山日出峰で日の出", zht: "城山日出峰看日出", zone: "동부", mapQuery: "성산일출봉",
    tip: "해 뜨기 한 시간 전에 출발하세요. 정상까지 계단이 이어져요.",
  },
  {
    id: "udo", period: "day", order: 2, slot: "오전", hours: "9시 ~ 12시",
    ko: "우도 자전거 한 바퀴", en: "Cycling around Udo Island", zh: "骑自行车环游牛岛", ja: "牛島を自転車で一周", zht: "騎腳踏車環遊牛島", zone: "동부", mapQuery: "우도",
    tip: "성산항에서 배를 타요. 바람이 세면 배가 쉬는 날이 있어요.",
  },
  {
    id: "market-lunch", period: "day", order: 3, slot: "점심", hours: "12시 ~ 14시",
    ko: "동문재래시장 먹거리", en: "Street food at Dongmun Market", zh: "东门市场小吃", ja: "東門市場の屋台グルメ", zht: "東門市場小吃", zone: "제주시", mapQuery: "제주 동문재래시장",
    tip: "말이 안 통하면 손가락으로 가리키고 '이거 주세요'면 충분해요.",
  },
  {
    id: "hyeopjae", period: "day", order: 4, slot: "오후", hours: "14시 ~ 17시",
    ko: "협재해수욕장 바닷가 산책", en: "Beach walk at Hyeopjae", zh: "挟才海边散步", ja: "挟才の海辺を散歩", zht: "挾才海邊散步", zone: "서부", mapQuery: "협재해수욕장",
    tip: "얕은 바다 건너로 비양도 섬이 보여요. 물때에 따라 풍경이 달라요.",
  },
  {
    id: "saebyeol", period: "day", order: 5, slot: "해 질 녘", hours: "해 질 무렵",
    ko: "새별오름 노을", en: "Sunset at Saebyeol Oreum", zh: "晓星岳看日落", ja: "セビョルオルムの夕日", zht: "曉星岳看夕陽", zone: "서부", mapQuery: "새별오름",
    tip: "'오름'은 작은 화산 언덕이에요. 내려올 때 어두워지니 불빛을 챙기세요.",
  },
  {
    id: "black-pork", period: "night", order: 1, slot: "저녁", hours: "18시 ~ 20시",
    ko: "흑돼지 거리에서 저녁", en: "Black pork BBQ street", zh: "黑猪肉烧烤一条街", ja: "黒豚焼肉通りで夕食", zht: "黑豬肉燒烤一條街", zone: "제주시", mapQuery: "Black Pork Street Jeju", // 한글 '흑돼지거리'로는 구글 지도가 위치를 찾지 못해 영어 이름을 씁니다
    tip: "돼지고기를 못 먹으면 갈치조림·고등어구이를 찾아보세요.",
  },
  {
    id: "night-market", period: "night", order: 2, slot: "밤", hours: "19시 ~ 22시",
    ko: "동문시장 야시장", en: "Dongmun Night Market", zh: "东门夜市", ja: "東門夜市", zht: "東門夜市", zone: "제주시", mapQuery: "동문야시장",
    tip: "카드가 되는지 먼저 물어보세요: '카드 돼요?'",
  },
  {
    id: "saeyeon", period: "night", order: 3, slot: "밤", hours: "해 진 뒤",
    ko: "새연교 야경 산책", en: "Night walk on Saeyeongyo Bridge", zh: "新缘桥夜景散步", ja: "セヨン橋の夜景散歩", zht: "新緣橋夜景散步", zone: "서귀포시", mapQuery: "새연교",
    tip: "다리에 불이 켜지면 서귀포 바다와 섬이 함께 보여요.",
  },
  {
    id: "stars", period: "night", order: 4, slot: "늦은 밤", hours: "21시 무렵",
    ko: "별빛누리공원 별 보기", en: "Stargazing at Byeolbitnuri Park", zh: "星光公园看星星", ja: "星光ヌリ公園で星空観察", zht: "星光公園看星星", zone: "제주시", mapQuery: "제주별빛누리공원",
    tip: "운영 시간과 쉬는 날이 바뀔 수 있어요. 가기 전에 확인하세요.",
  },
];

/** 낮 또는 밤의 활동만, 이른 순서대로 돌려줍니다. 원본 배열은 바꾸지 않습니다. */
export function activitiesFor(activities: TimeActivity[], period: DayPeriod): TimeActivity[] {
  return activities.filter((activity) => activity.period === period).sort((a, b) => a.order - b.order);
}

/** 상황별 한마디 예시 */
export const SHOW_PHRASES: ShowItem[] = [
  { ko: "이 버스 여기 가요?", roman: "I beoseu yeogi gayo?", en: "Does this bus go here?", zh: "这辆公交车去这里吗？", ja: "このバスはここに行きますか？", zht: "這班公車有到這裡嗎？" },
  { ko: "돼지고기 빼 주세요.", roman: "Dwaejigogi ppae juseyo.", en: "No pork, please.", zh: "请不要放猪肉。", ja: "豚肉を抜いてください。", zht: "請不要加豬肉。" },
  { ko: "카드 돼요?", roman: "Kadeu dwaeyo?", en: "Can I pay by card?", zh: "可以刷卡吗？", ja: "カードは使えますか？", zht: "可以刷卡嗎？" },
  { ko: "화장실 어디예요?", roman: "Hwajangsil eodiyeyo?", en: "Where is the restroom?", zh: "洗手间在哪里？", ja: "トイレはどこですか？", zht: "洗手間在哪裡？" },
  { ko: "도와주세요.", roman: "Dowa juseyo.", en: "Please help me.", zh: "请帮帮我。", ja: "助けてください。", zht: "請幫幫我。" },
];

/** 기사님께 목적지를 보여 줄 때 함께 띄우는 한마디 */
export const DRIVER_LINE: ShowItem = { ko: "기사님, 여기로 가 주세요.", roman: "Gisanim, yeogiro ga juseyo.", en: "Please take me here.", zh: "师傅，请带我去这里。", ja: "運転手さん、ここまでお願いします。", zht: "司機先生，請載我到這裡。" };

/** 이 아이디어를 서비스에 담는 순서 */
export const NEXT_STEPS = [
  { step: "1", title: "관광지마다 세 줄 이름", body: "한글 이름 · 소리 나는 대로 · 영어 뜻을 함께 저장해요." },
  { step: "2", title: "상세 화면에 보여주기 버튼", body: "누르면 목적지가 화면 가득 크게 떠요." },
  { step: "3", title: "권역으로 묶는 AI 일정", body: "하루에 한 권역씩 돌도록 일정을 짜요." },
];

/** 고른 분류의 아이디어만 남깁니다. "all" 이면 모두. */
export function filterIdeas(ideas: Idea[], filter: IdeaFilter): Idea[] {
  return filter === "all" ? ideas : ideas.filter((idea) => idea.category === filter);
}

/** 칩에 개수를 붙이려고 분류별 개수를 셉니다. */
export function countByCategory(ideas: Idea[]): Record<IdeaFilter, number> {
  return {
    all: ideas.length,
    language: ideas.filter((idea) => idea.category === "language").length,
    geography: ideas.filter((idea) => idea.category === "geography").length,
  };
}
