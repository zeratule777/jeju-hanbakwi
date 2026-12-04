// 앱(Flutter)이 쓸 외국인 여행자 화면의 문구 · 데이터를 JSON 한 덩어리로 만듭니다.
//
// 왜: 같은 문구(영어 · 중국어 간체 · 번체 · 일본어)를 앱에 손으로 옮겨 적으면 글자가 틀리기 쉽고,
// 웹을 고칠 때마다 앱이 뒤처집니다. 그래서 웹의 원본을 그대로 JSON 으로 내보내 app/assets 에 둡니다.
// 만들기 · 최신인지 확인은 appData.test.ts 가 합니다 (UPDATE_APP_DATA=1 로 실행하면 파일을 새로 씀).
//
// 함수로 된 문구(예: voice(name))는 JSON 에 넣을 수 없어 "{name}" 같은 빈칸이 있는 글로 바꿉니다.
// 앱은 빈칸을 채워 씁니다.
import { CATEGORY_LABEL, DRIVER_LINE, IDEAS, NEXT_STEPS, PAINS, SHOW_PHRASES, SHOW_PLACES, TIME_ACTIVITIES } from "./foreignerIdeas";
import { FOREIGNER_SPOTS, sampleAsDto } from "./foreignerSpots";
import { HERO_SLIDES } from "./heroSlides";
import { FOREIGN_LANGS, LANG_META, type PageLang } from "./i18n/lang";
import { messagesFor } from "./i18n/messages";
import { JEJU_FOODS } from "./jejuFoods";
import { mapForApp } from "./jejuMap";
import { ZONES } from "./jejuZones";
import { POPULAR, pickKoreanName, pickPhoto } from "./popularPicks";
import { FOREIGNER, HOME_HUB, LANG_CARDS } from "./brand";
import { CONSENT_VERSION } from "./consent";

const PAGE_LANGS: PageLang[] = ["ko", ...FOREIGN_LANGS];

/** 웹 사진 주소(/hero/S001.jpg · /foreigner-spots/udo.jpg · /foreigner-foods/momguk.jpg)를 앱에 함께 넣은 사진 경로로 바꿉니다. */
export function appImagePath(webSrc: string): string {
  const file = webSrc.split("/").pop() ?? "";
  if (webSrc.startsWith("/hero/")) return `assets/foreigner/hero/${file}`;
  if (webSrc.startsWith("/foreigner-spots/")) return `assets/foreigner/spots/${file}`;
  if (webSrc.startsWith("/foreigner-foods/")) return `assets/foreigner/foods/${file}`;
  if (webSrc.startsWith("/popular-picks/")) return `assets/foreigner/picks/${file}`;
  return webSrc;
}

/** 머무는 시간 함수를 빈칸 세 개짜리 글로: 분만 · 시간만 · 시간+분 */
function stayTemplates(stay: (minutes: number) => string) {
  return {
    minutes: stay(37).replace("37", "{m}"),
    hours: stay(120).replace("2", "{h}"),
    hoursMinutes: stay(157).replace("37", "{m}").replace("2", "{h}"),
  };
}

function messagesJson(lang: PageLang) {
  const t = messagesFor(lang);
  // 웹과 앱이 다르게 동작하는 곳(지도 · 음식 카드)은 t.app 의 앱용 문장으로 바꿔 넣습니다.
  return {
    header: t.header,
    page: { ...t.page, demoLead: t.app.demoLead, timeLead: t.app.timeLead },
    show: { ...t.show, noMap: t.app.noMap },
    speak: { ...t.speak, voice: t.speak.voice("{name}") },
    map: { langsLabel: t.map.langsLabel, open: t.map.open, langLabels: t.map.langLabels },
    time: t.time,
    zones: { ...t.zones, listTitle: t.zones.listTitle("{zone}"), areaLabel: t.zones.areaLabel("{zone}") },
    hero: { ...t.hero, alt: t.hero.alt("{name}") },
    spots: { ...t.spots, stay: stayTemplates(t.spots.stay) },
    foods: { ...t.foods, lead: t.app.foodsLead, tapHint: t.app.foodsTapHint },
    chat: t.chat, // 한국어 도우미 챗봇 — 웹과 같은 문구(앱도 같은 서버 /chat 을 부름)
    privacy: t.privacy, // 개인정보 처리방침 · 동의 창 — 웹과 같은 문구({v} 는 consentVersion 으로 채움)
  };
}

export function buildAppData() {
  return {
    note: "web/src/lib/appData.ts 가 만든 파일입니다. 직접 고치지 말고 웹의 원본을 고친 뒤 다시 만드세요.",
    langs: Object.fromEntries(
      PAGE_LANGS.map((lang) => {
        const meta = LANG_META[lang];
        return [lang, { native: meta.native, shows: meta.shows, heroFirst: appImagePath(meta.heroFirst) }];
      }),
    ),
    foreignLangs: FOREIGN_LANGS,
    consentVersion: CONSENT_VERSION, // 개인정보 동의서 버전 — 서버 services/consent.py 와 같아야 함(POST /me/consent 로 보냄)
    messages: Object.fromEntries(PAGE_LANGS.map((lang) => [lang, messagesJson(lang)])),
    home: {
      hub: HOME_HUB,
      langCards: Object.fromEntries(FOREIGN_LANGS.map((lang) => [lang, { ...LANG_CARDS[lang], photo: appImagePath(LANG_CARDS[lang].photo) }])),
      foreigner: FOREIGNER,
      categoryLabel: CATEGORY_LABEL,
      pains: PAINS,
      ideas: IDEAS,
      nextSteps: NEXT_STEPS,
    },
    showPlaces: SHOW_PLACES,
    showPhrases: SHOW_PHRASES,
    driverLine: DRIVER_LINE,
    timeActivities: TIME_ACTIVITIES,
    // 권역 색(CSS 변수)은 웹 전용이라 앱에 보내지 않습니다. 앱은 zoneColor 로 같은 규칙(제주시 · 서귀포 primary, 동부 · 서부 secondary)을 씁니다.
    zones: ZONES.map((zone) => ({ id: zone.id, name: zone.name, en: zone.en, zh: zone.zh, ja: zone.ja, zht: zone.zht, lead: zone.lead, spots: zone.spots })),
    // 네 권역 그림의 모양(해안선 · 경계 · 상징물 · 이름표 자리). 앱이 같은 그림을 그리도록 숫자를 그대로 보냅니다.
    zoneMap: mapForApp(),
    heroSlides: HERO_SLIDES.map((slide) => ({ ...slide, src: appImagePath(slide.src) })),
    popular: Object.fromEntries(
      FOREIGN_LANGS.map((lang) => {
        const section = POPULAR[lang];
        return [
          lang,
          {
            ...section,
            picks: section.picks.map((pick) => {
              const photo = pickPhoto(pick);
              return {
                ...pick,
                ko: pickKoreanName(pick),
                photo: photo ? appImagePath(photo.src) : null,
                credit: photo ? `${photo.author} · ${photo.license}` : null,
              };
            }),
          },
        ];
      }),
    ),
    // 제주 향토 음식 14가지(소리 나는 대로 적은 이름 · 언어별 재료 · 사진은 앱에 함께 넣은 파일)
    // 갤러리 사진도 앱에 함께 넣은 파일 경로로 바꿉니다(갤러리가 없는 음식은 빈 목록).
    foods: JEJU_FOODS.map((food) => ({
      ...food,
      photo: { ...food.photo, src: appImagePath(food.photo.src) },
      gallery: (food.gallery ?? []).map((photo) => ({ ...photo, src: appImagePath(photo.src) })),
    })),
    // 서버에 닿지 못할 때 보여 줄 명소 20곳 (서버 응답과 같은 모양)
    sampleSpots: sampleAsDto(FOREIGNER_SPOTS).map((spot) => ({ ...spot, image_url: spot.image_url ? appImagePath(spot.image_url) : null })),
  };
}
