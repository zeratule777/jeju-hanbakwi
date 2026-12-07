// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "몬딱 제주",
  tagline: "나만의 제주 여행 길잡이",
  description:
    "취향에 맞는 제주 관광지를 찾아볼 수 있어요.",
  greeting: "어디로 한 바퀴 돌까요?",
};

// 외국인 여행자 불편 개선 아이디어 화면(/foreigner)의 제목·안내 문구
export const FOREIGNER = {
  title: "말이 안 통하고 길이 낯선 제주, 더 쉽게",
  kicker: "아이디어 제안",
  lead: "한글을 모르는 외국인 여행자가 제주에서 겪는 두 가지 불편, 언어 장벽과 낯선 지리를 줄이는 방법을 모았어요.",
  homeCardTitle: "외국인 여행자를 위한 아이디어",
  homeCardBody: "한글을 몰라도, 길을 몰라도 제주를 한 바퀴 돌 수 있게 하는 방법을 소개해요.",
  homeCardButton: "아이디어 보기",
  painsTitle: "외국인 여행자가 겪는 불편",
  ideasTitle: "개선 아이디어",
  ideasEmpty: "이 분류에는 아직 아이디어가 없어요.",
  ideasLead: "불편의 갈래를 고른 뒤, 카드를 옆으로 넘겨 보세요.",
  demoTitle: "직접 체험해 보기",
  demoLead: "택시나 버스에서 휴대폰 화면을 보여 주기만 하면 되도록 만든 카드예요. 목적지를 고르면 지도도 함께 나와요. '크게 보기'를 눌러 보세요.",
  timeTitle: "낮과 밤, 시간별로 즐기기",
  timeShort: "낮·밤 즐길 거리",
  timeLead: "낮과 밤을 골라 시간 순서대로 둘러보세요. 활동을 누르면 지도가 그곳으로 바뀌어요.",
  zonesTitle: "네 권역으로 보는 명소 20",
  zonesShort: "권역별 명소",
  zonesLead: "한라산을 가운데 두고 바다를 따라 한 바퀴. 구역이나 칩을 누르면 그 권역의 명소만 사진으로 나오고, 사진을 누르면 자세히 볼 수 있어요. 하루에 한 권역씩 돌면 이동이 줄어요. 요금·시간은 수업용 샘플 값이에요.",
  spotsLoading: "명소를 불러오는 중이에요...",
  spotsEmpty: "이 권역에는 아직 명소가 없어요.",
  spotsOffline: "서버에 연결하지 못해, 화면에 넣어 둔 같은 내용의 샘플을 보여 드리고 있어요.",
  nextTitle: "몬딱 제주에 이렇게 담아요",
  backHome: "제주 명소 더 둘러보기", // 한국어 견본 화면 맨 아래 버튼(탐색으로 감)
};

// 홈(/): 안내 언어 고르기 + 외국인 여행자가 겪는 불편 (홈은 한국어, 고른 뒤의 화면은 그 언어)
export const HOME_HUB = {
  kicker: "외국인 여행자 안내",
  title: "어느 언어로 제주를 안내할까요?",
  lead: "언어를 고르면 그 언어로 된 여행자 화면으로 이동해요. 기사님께 보여 줄 한글 이름은 어느 언어 화면에서나 함께 나와요.",
  langsTitle: "안내 언어 고르기",
  // 홈 첫 칸은 여권 모양: 표지(제주 말 인사) → 입국 도장(언어 고르기)
  coverLine: "REPUBLIC OF KOREA · JEJU ISLAND",
  passportWord: "여권 PASSPORT",
  // 여권 맨 아래 기계 판독 줄 흉내(꾸밈). 몬딱 제주 · 혼저옵서예를 판독 줄 글자로
  mrz: ["P<KORMONTTAK<<JEJU<<<<<<<<<<<<<<<<<<<<<", "HONJEOOPSEOYE<<WELCOME<<2026<<<<<<<<<<<"],
  hello: "혼저옵서예!",
  helloMeaning: "제주 말로 \"어서 오세요\" · 도장을 골라 입국하세요",
  visasTitle: "VISAS · 입국 도장",
  statNote:
    "2025년 제주를 찾은 외국인은 중국 70.2% · 대만 10.4% · 일본 3.7% 순이에요(제주도관광협회 집계를 인용한 보도). 같은 중국어라도 중국 본토는 간체, 대만 · 홍콩은 번체를 써서 나눠 두었어요.",
  koreanSample: "한국어 견본 화면 보기",
  painsLead: "한글을 모르는 외국인 여행자가 제주에서 겪는 불편을 두 갈래, 언어 장벽과 낯선 지리로 나눠 봤어요.",
};

// 홈의 언어 카드. 인사와 버튼은 그 언어로, 누구를 위한 화면인지는 한국어로 적습니다.
export const LANG_CARDS = {
  en: { greeting: "Welcome to Jeju", who: "영어 · 여러 나라 여행자가 함께 읽어요", cta: "Start in English", stamp: "Welcome!", photo: "/hero/S001.jpg" },
  zh: { greeting: "欢迎来到济州", who: "중국어 간체 · 중국 본토, 제주 외국인 관광객의 70.2%", cta: "用简体中文开始", stamp: "欢迎！", photo: "/hero/S019.jpg" },
  zht: { greeting: "歡迎來到濟州", who: "중국어 번체 · 대만(10.4%) · 홍콩", cta: "用繁體中文開始", stamp: "歡迎！", photo: "/hero/S016.jpg" },
  ja: { greeting: "済州へようこそ", who: "일본어 · 제주 외국인 관광객 3위(3.7%)", cta: "日本語で始める", stamp: "ようこそ！", photo: "/hero/S004.jpg" },
} as const;

// 상단 메뉴·하단 탭에서 함께 쓰는 메뉴 목록
export const NAV_ITEMS = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/explore", label: "탐색", icon: "compass" },
] as const;

// 넓은 화면의 상단 메뉴 끝에만 붙는 관리자 칸. 누구에게나 보이고, 권한 확인은 /admin 화면과 서버가 합니다.
// 관리 작업은 데스크톱에서 하므로 휴대폰 하단 탭에는 넣지 않습니다(필요하면 주소창에 /admin).
export const ADMIN_NAV_ITEM = { href: "/admin", label: "관리자", icon: "lock" } as const;
