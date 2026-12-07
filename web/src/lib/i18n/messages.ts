// 외국인 여행자 화면의 문구 모양과, 언어로 문구를 고르는 함수.
// 문구는 언어마다 한 파일(ko · en · zh · zht · ja)에 있고, 모두 이 모양(ForeignerMessages)을 따릅니다.
// '개선 아이디어' · '다음 단계'는 만드는 사람에게 하는 말이라 한국어 홈(/)에만 두고 번역하지 않습니다.
// 빠진 문구가 있으면 타입 검사와 테스트(i18n.test.ts)가 알려 줍니다.
import type { DayPeriod } from "../foreignerIdeas";
import type { AreaFilter, SpotKind } from "../foreignerSpots";
import type { MapLang } from "../googleMap";
import type { FoodFlag, FoodKind, FoodLevel, FoodWhen } from "../jejuFoods";
import type { ZoneId } from "../jejuZones";
import { EN } from "./en";
import { JA } from "./ja";
import { KO } from "./ko";
import type { PageLang } from "./lang";
import { ZH } from "./zh";
import { ZHT } from "./zht";

export type ActivityText = { slot: string; hours: string; tip: string };

export type ForeignerMessages = {
  // 맨 위 머리글 · 좁은 화면의 하단 탭 (언어별 화면에서만 씀. 한국어 화면은 원래 메뉴 그대로)
  header: { brand: string; home: string; languages: string; mainMenu: string; bottomMenu: string };
  page: {
    metaTitle: string;
    kicker: string;
    title: string;
    lead: string;
    jumpLabel: string; // '바로 가기' 칩 묶음 이름(화면 읽기 프로그램용)
    langSwitchLabel: string;
    demoTitle: string;
    demoLead: string;
    timeTitle: string;
    timeShort: string;
    timeLead: string;
    zonesTitle: string;
    zonesShort: string;
    zonesLead: string;
    backLabel: string;
    backHref: string;
  };
  show: { modesLabel: string; place: string; phrase: string; bigView: string; close: string; noMap: string };
  speak: {
    listen: string;
    stop: string;
    slow: string;
    unsupported: string;
    voice: (name: string) => string;
    noKoreanVoice: string;
    translate: { label: string; to: string }[]; // Google 번역 링크 (to: 번역할 언어)
  };
  map: { langsLabel: string; open: string; loading: string; frameTitle: (label: string) => string; langLabels: Record<MapLang, string> };
  time: {
    periodsLabel: string;
    periods: Record<DayPeriod, string>;
    leads: Record<DayPeriod, string>;
    empty: string;
    note: string;
    items: Record<string, ActivityText>; // 활동 id 로 찾음
  };
  zones: {
    pickLabel: string;
    svgTitle: string;
    hallasan: string;
    north: string;
    caption: string;
    emptyTitle: string;
    emptyBody: string;
    listTitle: (zone: string) => string;
    areaLabel: (zone: string) => string;
    openMap: string;
    names: Record<ZoneId, string>;
    leads: Record<ZoneId, string>;
    kinds: Record<string, string>; // 한글 분류(바다 · 오름 …) → 이 언어
    tips: Record<string, string>; // 명소 한글 이름 → 한마디
  };
  hero: {
    label: string;
    prev: string;
    next: string;
    pause: string;
    play: string;
    photo: string;
    alt: (name: string) => string;
    lines: Record<string, string>; // 사진 주소 → 사진 위 한 줄
  };
  spots: {
    pickLabel: string;
    infoLabel: string;
    photo: string;
    loading: string;
    empty: string;
    offline: string;
    free: string;
    paid: string;
    rainOk: string;
    englishSign: string;
    more: string; // '전체'에서 나머지 명소 펼치기
    less: string;
    close: string; // 자세히 보기 창 닫기
    details: string; // 타일을 누르면 열리는 창(화면 읽기 프로그램용 이름)
    swipeHint: string; // 앱에서만 씀: 사진을 좌우로 넘기는 줄 위 안내. {count} 는 앱이 명소 수로 채움
    stay: (minutes: number) => string;
    areas: Record<AreaFilter, string>; // 서버의 한글 권역 이름 → 이 언어
    kinds: Record<SpotKind, string>;
  };
  // 제주 향토 음식 칸. 음식 이름 · 재료는 lib/jejuFoods.ts 에 있고, 여기는 칸의 제목 · 안내 · 버튼 글만 둡니다.
  foods: {
    title: string;
    short: string; // 바로 가기 칩
    lead: string;
    listLabel: string;
    tapHint: string; // 사진 위 '누르면 재료' 표시
    ingredients: string;
    backToPhoto: string;
    morePhotos: string; // 사진 위 '사진 n장' 단추(누르면 사진 창)
    photo: string;
    sound: string; // '소리 나는 대로' 줄의 이름(화면 읽기 프로그램용)
    kinds: Record<FoodKind, string>;
    whens: Record<FoodWhen, { title: string; sub: string }>; // 줄 머리말
    levels: Record<FoodLevel, string>; // 도전 단계 배지
    levelLabel: string; // '도전 단계'(화면 읽기 프로그램용)
    flags: Record<FoodFlag, string>; // 먹기 전에 알아 둘 표시
    skipLabel: string; // '빼고 보기' 칩 줄 이름
    skipped: string; // 흐려진 카드에 붙는 말
    rowEmpty: string; // 한 줄이 모두 흐려졌을 때
    flagNote: string; // 표시는 '보통 그렇다'는 안내
  };
  // 앱(Flutter)에서만 바꿔 쓰는 문장. 웹은 화면 안에 지도를 띄우고 사진을 눌러 재료를 보여 주지만,
  // 앱은 'Google 지도' 버튼으로 열고 카드를 누르면 아래 창이 올라와서, 웹 문장을 그대로 쓰면 틀린 안내가 됩니다.
  // appData.ts 가 앱용 JSON 을 만들 때 같은 자리(page.demoLead · page.timeLead · show.noMap · foods.lead · foods.tapHint)에 넣습니다.
  // 한국어 도우미 챗봇(오른쪽 아래 버튼 → 대화 창). 답은 서버(/chat)의 AI 가 이 화면 언어로 씁니다.
  chat: {
    open: string; // 떠 있는 버튼
    title: string;
    lead: string; // 창 맨 위 한 줄 소개(이 도우미가 무엇을 하는지)
    close: string;
    placeholder: string;
    send: string;
    examples: string[]; // 처음에 눌러 볼 수 있는 질문(한글 고유명사를 일부러 넣음)
    you: string; // 내 말 · 도우미 말 이름(화면 읽기 프로그램용)
    helper: string;
    thinking: string;
    unavailable: string; // 서버에 AI 키가 없음(503)
    failed: string; // 잠깐 실패(502 · 연결 실패 · 시간 초과)
    disclaimer: string; // AI 답은 틀릴 수 있다는 안내
    // 로그인 · 하루 무료 횟수 · 본인 키 ({n} 은 화면이 숫자로 채움 — 앱도 같은 문구를 씀)
    signInLead: string;
    signIn: string;
    signOut: string;
    loginNotReady: string; // 로그인 설정(Supabase)이 없을 때
    freeLeft: string; // "무료 {n}번 남음"
    usingOwnKey: string;
    keyTitle: string;
    keyHelp: string;
    keyGet: string; // Google AI Studio 링크 글
    keyPlaceholder: string;
    keySave: string;
    keyRemove: string;
    keyBadShape: string;
    needLogin: string; // 401
    freeUsedUp: string; // 402
    badKey: string; // 400
    tooMany: string; // 429
    suspended: string; // 423 관리자가 이용 정지
  };
  // 개인정보 처리방침 화면 · 챗봇 첫 로그인 때의 동의 창 · 챗봇 안의 동의 안내 (원본 문서는 docs/privacy.md)
  // {v} 는 화면이 동의서 버전(lib/consent.ts 의 CONSENT_VERSION)으로 채움 — 앱도 같은 문구를 씀
  privacy: {
    link: string; // 화면 맨 아래 · 동의 창의 '처리방침' 링크 글
    title: string;
    sample: string; // 수업용 샘플 · 실제 서비스 전 검토 필요
    version: string; // "버전 {v}"
    sections: { title: string; items: string[] }[];
    back: string; // 여행자 화면으로 돌아가기
    consent: {
      title: string;
      lead: string;
      rows: { label: string; value: string }[]; // 항목 · 목적 · 보유 기간 · 맡기는 곳 · 국외 이전 · 거부할 권리
      agreeCollect: string; // 필수 칸 1: 수집 · 이용
      agreeTransfer: string; // 필수 칸 2: 국외 이전
      viewFull: string; // 전문 보기
      agree: string;
      decline: string; // 동의 안 함(로그아웃)
      saving: string;
      failed: string; // 저장 · 확인 실패(서버 꺼짐 등)
      stale: string; // 409 — 화면의 동의서가 옛 버전
    };
    inChat: {
      needConsent: string; // 챗봇 창: 동의가 없어 쓸 수 없음(403 포함)
      giveConsent: string; // 동의 창 다시 열기 버튼
      withdraw: string; // 동의 철회 버튼
      withdrawConfirm: string;
      checking: string; // 동의 여부를 확인하는 중
    };
  };
  app: {
    demoLead: string;
    timeLead: string;
    noMap: string;
    foodsLead: string;
    foodsTapHint: string; // 카드의 화면 읽기 프로그램용 이름 뒤에 붙음
  };
};

const MESSAGES: Record<PageLang, ForeignerMessages> = { ko: KO, en: EN, zh: ZH, zht: ZHT, ja: JA };

export function messagesFor(lang: PageLang): ForeignerMessages {
  return MESSAGES[lang];
}
