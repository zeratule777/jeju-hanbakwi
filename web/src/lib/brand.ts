// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "제주 한 바퀴",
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
  zonesTitle: "낯선 지리, 네 권역으로 한눈에",
  zonesShort: "네 권역 그림",
  zonesLead: "한라산을 가운데 두고 바다를 따라 한 바퀴. 구역을 누르면 그곳의 추천 명소가 나와요. 하루에 한 권역씩 돌면 이동이 줄어요.",
  nextTitle: "제주 한 바퀴에 이렇게 담아요",
  backHome: "홈으로",
};

// 상단 메뉴·하단 탭에서 함께 쓰는 메뉴 목록
export const NAV_ITEMS = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/explore", label: "탐색", icon: "compass" },
] as const;
