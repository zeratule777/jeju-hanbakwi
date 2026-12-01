// 한국어 문구 — 원래 한국어 화면(/foreigner)의 문구 그대로입니다.
// 제목 · 안내는 brand.ts 의 FOREIGNER, 아이디어 · 권역 · 활동의 글은 각 데이터 파일에서 가져와 두 번 적지 않습니다.
import { BRAND, FOREIGNER } from "../brand";
import { PERIOD_LABEL, TIME_ACTIVITIES } from "../foreignerIdeas";
import { stayLabel } from "../foreignerSpots";
import { HERO_SLIDES } from "../heroSlides";
import { ZONES } from "../jejuZones";
import type { ForeignerMessages } from "./messages";

const zoneSpots = ZONES.flatMap((zone) => zone.spots);

export const KO: ForeignerMessages = {
  header: { brand: BRAND.name, home: "홈", languages: "언어", mainMenu: "주요 메뉴", bottomMenu: "하단 메뉴" },
  page: {
    metaTitle: FOREIGNER.homeCardTitle,
    kicker: FOREIGNER.kicker,
    title: FOREIGNER.title,
    lead: FOREIGNER.lead,
    jumpLabel: "바로 가기",
    langSwitchLabel: "화면 언어",
    demoTitle: FOREIGNER.demoTitle,
    demoLead: FOREIGNER.demoLead,
    timeTitle: FOREIGNER.timeTitle,
    timeShort: FOREIGNER.timeShort,
    timeLead: FOREIGNER.timeLead,
    zonesTitle: FOREIGNER.zonesTitle,
    zonesShort: FOREIGNER.zonesShort,
    zonesLead: FOREIGNER.zonesLead,
    spotsTitle: FOREIGNER.spotsTitle,
    spotsShort: FOREIGNER.spotsShort,
    spotsLead: FOREIGNER.spotsLead,
    backLabel: FOREIGNER.backHome,
    backHref: "/explore",
  },
  show: {
    modesLabel: "보여주기 종류",
    place: "목적지 보여주기",
    phrase: "한마디 보여주기",
    bigView: "크게 보기",
    close: "닫기",
    noMap: "한마디에는 지도가 없어요. ‘목적지 보여주기’에서 장소를 고르면 지도가 함께 나와요.",
  },
  speak: {
    listen: "소리로 듣기",
    stop: "멈추기",
    slow: "천천히",
    unsupported: "이 브라우저는 소리 내어 읽기를 지원하지 않아요. 'Google 번역에서 열기'로 들어 보세요.",
    voice: (name) => `음성: ${name}`,
    noKoreanVoice: "이 기기에서 한국어 음성을 찾지 못해 기본 음성으로 읽어요. 어색하면 Google 번역에서 들어 보세요.",
    translate: [
      { label: "Google 번역에서 열기", to: "en" },
      { label: "중국어(간체)로 번역 (简体)", to: "zh-CN" },
      { label: "중국어(번체)로 번역 (繁體)", to: "zh-TW" },
      { label: "일본어로 번역 (日本語)", to: "ja" },
    ],
  },
  map: {
    langsLabel: "지도 글자 언어",
    open: "Google 지도에서 열기",
    loading: "지도를 불러오는 중이에요…",
    frameTitle: (label) => `${label} 지도`,
    langLabels: { en: "English", "zh-CN": "简体中文", "zh-TW": "繁體中文", ja: "日本語", ko: "한국어" },
  },
  time: {
    periodsLabel: "낮과 밤",
    periods: PERIOD_LABEL,
    leads: { day: "해돋이부터 노을까지, 밝을 때 돌아보기 좋은 곳", night: "해가 진 뒤에도 즐길 수 있는 먹거리와 야경" },
    empty: "이 시간대에는 아직 활동이 없어요.",
    note: "시각은 계절과 날씨에 따라 달라지는 대략값이에요.",
    items: Object.fromEntries(TIME_ACTIVITIES.map((a) => [a.id, { slot: a.slot, hours: a.hours, tip: a.tip }])),
  },
  zones: {
    pickLabel: "권역 고르기",
    svgTitle: "한라산을 가운데 둔 제주 네 권역 그림. 구역을 누르면 추천 명소가 나와요.",
    hallasan: "한라산 Hallasan",
    north: "↑ 북 N",
    caption: "위치는 대략적인 그림이에요. 실제 거리와 모양은 다릅니다.",
    emptyTitle: "그림에서 구역을 눌러 보세요",
    emptyBody: "제주시 · 서귀포시 · 동부 · 서부 가운데 하나를 고르면 그곳의 추천 명소가 나와요.",
    listTitle: (zone) => `${zone} 추천 명소`,
    areaLabel: (zone) => `${zone} 명소 보기`,
    openMap: "Google 지도에서 열기",
    names: Object.fromEntries(ZONES.map((zone) => [zone.id, zone.name])) as ForeignerMessages["zones"]["names"],
    leads: Object.fromEntries(ZONES.map((zone) => [zone.id, zone.lead])) as ForeignerMessages["zones"]["leads"],
    kinds: Object.fromEntries(zoneSpots.map((spot) => [spot.kind, spot.kind])),
    tips: Object.fromEntries(zoneSpots.map((spot) => [spot.ko, spot.tip])),
  },
  hero: {
    label: "제주 풍경 사진",
    prev: "이전 사진",
    next: "다음 사진",
    pause: "자동 넘기기 멈춤",
    play: "자동 넘기기 다시 시작",
    photo: "사진",
    alt: (name) => `${name} 풍경`,
    lines: Object.fromEntries(HERO_SLIDES.map((slide) => [slide.src, slide.line])),
  },
  spots: {
    pickLabel: "권역 고르기",
    infoLabel: "이용 정보",
    photo: "사진",
    loading: FOREIGNER.spotsLoading,
    empty: FOREIGNER.spotsEmpty,
    offline: FOREIGNER.spotsOffline,
    free: "무료",
    paid: "유료",
    rainOk: "비 와도 OK",
    englishSign: "영어 안내",
    stay: stayLabel,
    areas: { 전체: "전체", 제주시: "제주시", 서귀포시: "서귀포시", 동부: "동부", 서부: "서부" },
    kinds: { 바다: "바다", "오름·산": "오름·산", 폭포: "폭포", 숲: "숲", 시장: "시장", 역사: "역사", 문화: "문화", 걷기: "걷기" },
  },
};
