// 언어별 화면 문구가 빠짐없이 있는지, 언어 고르기 · 시간 표시 · 소개 고르기가 맞는지 확인합니다.
// 번역이 자연스러운지는 사람이 봐야 하지만, 빠진 문구 · 한국어를 그대로 둔 실수는 여기서 잡습니다.
import { describe, expect, it } from "vitest";
import { SHOW_PHRASES, SHOW_PLACES, DRIVER_LINE, TIME_ACTIVITIES } from "../foreignerIdeas";
import { AREA_FILTERS, FOREIGNER_SPOTS, spotBlurb } from "../foreignerSpots";
import { HERO_SLIDES } from "../heroSlides";
import { ZONES } from "../jejuZones";
import { FOREIGN_LANGS, LANG_META, isForeignLang, langFromPath, type PageLang } from "./lang";
import { messagesFor } from "./messages";

const ALL: PageLang[] = ["ko", ...FOREIGN_LANGS];
const zoneSpots = ZONES.flatMap((zone) => zone.spots);
const HANGUL = /\p{Script=Hangul}/u;
const JAPANESE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const HAN = /\p{Script=Han}/u;

describe("언어별 문구가 빠짐없이 있다", () => {
  for (const lang of ALL) {
    const t = messagesFor(lang);
    it(`${lang}: 머리글 · 활동 · 권역 · 사진 · 카드`, () => {
      expect(t.header.brand && t.header.home && t.header.languages).toBeTruthy();
      for (const activity of TIME_ACTIVITIES) expect(t.time.items[activity.id]?.tip, `${lang} 활동 ${activity.id}`).toBeTruthy();
      for (const zone of ZONES) {
        expect(t.zones.names[zone.id]).toBeTruthy();
        expect(t.zones.leads[zone.id]).toBeTruthy();
      }
      for (const spot of zoneSpots) {
        expect(t.zones.tips[spot.ko], `${lang} 권역 명소 ${spot.ko}`).toBeTruthy();
        expect(t.zones.kinds[spot.kind], `${lang} 분류 ${spot.kind}`).toBeTruthy();
      }
      for (const slide of HERO_SLIDES) expect(t.hero.lines[slide.src], `${lang} 사진 ${slide.src}`).toBeTruthy();
      for (const area of AREA_FILTERS) expect(t.spots.areas[area]).toBeTruthy();
      for (const spot of FOREIGNER_SPOTS) expect(t.spots.kinds[spot.kind]).toBeTruthy();
    });
  }

  it("외국어 화면의 머리글 · 제목 · 안내는 한국어 문구를 그대로 두지 않았다", () => {
    for (const lang of FOREIGN_LANGS) {
      const t = messagesFor(lang);
      for (const text of [t.header.brand, t.header.home, t.page.title, t.page.lead, t.page.zonesLead, t.zones.leads.east, ...Object.values(t.app)]) {
        expect(text, `${lang}: 빈 문구`).toBeTruthy();
        expect(HANGUL.test(text), `${lang}: "${text}"`).toBe(false);
      }
    }
  });

  it("한국어 화면 문구는 원래 데이터와 같다(두 번 적지 않음)", () => {
    const ko = messagesFor("ko");
    expect(ko.time.items.sunrise.tip).toBe(TIME_ACTIVITIES[0].tip);
    expect(ko.zones.tips["우도"]).toBe(zoneSpots.find((spot) => spot.ko === "우도")?.tip);
  });
});

describe("일본어 이름이 빠짐없이 있다", () => {
  it("명소 20곳 · 권역 · 큰 사진 · 보여 주는 카드 · 활동", () => {
    const items = [
      ...FOREIGNER_SPOTS.map((spot) => [spot.id, spot.ja] as const),
      ...FOREIGNER_SPOTS.map((spot) => [`${spot.id} 소개`, spot.blurbJa] as const),
      ...ZONES.map((zone) => [zone.name, zone.ja] as const),
      ...zoneSpots.map((spot) => [spot.ko, spot.ja] as const),
      ...HERO_SLIDES.map((slide) => [slide.ko, slide.ja] as const),
      ...[...SHOW_PLACES, ...SHOW_PHRASES, DRIVER_LINE].map((item) => [item.ko, item.ja] as const),
      ...TIME_ACTIVITIES.map((activity) => [activity.ko, activity.ja] as const),
    ];
    for (const [label, text] of items) {
      expect(text, `${label} 의 일본어가 비어 있음`).toBeTruthy();
      expect(JAPANESE.test(text), `${label}: "${text}"`).toBe(true);
      expect(HANGUL.test(text), `${label}: "${text}" 에 한글이 섞임`).toBe(false);
    }
  });
});

describe("중국어 번체 이름이 빠짐없이 있다", () => {
  const items = [
    ...FOREIGNER_SPOTS.map((spot) => [spot.id, spot.zht, spot.zh] as const),
    ...FOREIGNER_SPOTS.map((spot) => [`${spot.id} 소개`, spot.blurbZht, spot.blurbZh] as const),
    ...ZONES.map((zone) => [zone.name, zone.zht, zone.zh] as const),
    ...zoneSpots.map((spot) => [spot.ko, spot.zht, spot.zh] as const),
    ...HERO_SLIDES.map((slide) => [slide.ko, slide.zht, slide.zh] as const),
    ...[...SHOW_PLACES, ...SHOW_PHRASES, DRIVER_LINE].map((item) => [item.ko, item.zht, item.zh] as const),
    ...TIME_ACTIVITIES.map((activity) => [activity.ko, activity.zht, activity.zh] as const),
  ];

  it("명소 · 권역 · 큰 사진 · 보여 주는 카드 · 활동 모두 한자로", () => {
    for (const [label, text] of items) {
      expect(text, `${label} 의 번체가 비어 있음`).toBeTruthy();
      expect(HAN.test(text), `${label}: "${text}"`).toBe(true);
      expect(HANGUL.test(text), `${label}: "${text}" 에 한글이 섞임`).toBe(false);
    }
  });

  it("간체를 그대로 복사하지 않았다(번체 글자로 바뀐 것이 많다)", () => {
    const differs = items.filter(([, zht, zh]) => zht !== zh).length;
    expect(differs).toBeGreaterThan(items.length / 2);
    expect(FOREIGNER_SPOTS.find((spot) => spot.id === "haenyeo")?.zht).toBe("濟州海女博物館"); // 济 → 濟
  });
});

describe("언어 고르기", () => {
  it("우리가 만든 세 언어만 주소로 받는다", () => {
    expect(FOREIGN_LANGS.every(isForeignLang)).toBe(true);
    expect(isForeignLang("fr")).toBe(false);
    expect(isForeignLang("ko")).toBe(false); // 한국어는 /foreigner 라 [lang] 주소로 받지 않음
  });

  it("외국어 화면은 그 언어 뜻 하나, 한국어 화면은 셋 다 보여 준다", () => {
    expect(LANG_META.ko.shows).toEqual(["en", "zh", "zht", "ja"]);
    for (const lang of FOREIGN_LANGS) {
      expect(LANG_META[lang].shows).toEqual([lang]);
      expect(LANG_META[lang].mapLangs).toContain("ko"); // 기사님께 보여 줄 한국어 지도는 언제나
      expect(LANG_META[lang].path).toBe(`/foreigner/${lang}`);
    }
  });
});

describe("langFromPath (머리글이 메뉴 언어를 고르는 데 씀)", () => {
  it("언어별 화면 주소에서만 언어를 찾는다", () => {
    expect(langFromPath("/foreigner/ja")).toBe("ja");
    expect(langFromPath("/foreigner/zh/")).toBe("zh");
    expect(langFromPath("/foreigner/zht")).toBe("zht");
    expect(langFromPath("/foreigner/en/anything")).toBe("en");
  });

  it("홈 · 한국어 견본 · 다른 화면 · 없는 언어는 null", () => {
    for (const path of ["/", "/foreigner", "/explore", "/spots/3", "/foreigner/fr", "/en"]) {
      expect(langFromPath(path), path).toBeNull();
    }
  });
});

describe("머무는 시간 표시", () => {
  it.each([
    ["ko", "약 1시간 30분", "약 40분"],
    ["en", "About 1 h 30 min", "About 40 min"],
    ["zh", "约1小时30分钟", "约40分钟"],
    ["zht", "約1小時30分鐘", "約40分鐘"],
    ["ja", "約1時間30分", "約40分"],
  ] as const)("%s", (lang, ninety, forty) => {
    const { stay } = messagesFor(lang).spots;
    expect(stay(90)).toBe(ninety);
    expect(stay(40)).toBe(forty);
  });
});

describe("spotBlurb (카드 소개 글 고르기)", () => {
  const spot = { tip_ko: "한마디", blurb_en: "English", blurb_zh: "中文", blurb_ja: "日本語", blurb_zht: "繁體" };

  it("화면 언어의 소개를 고른다", () => {
    expect(spotBlurb(spot, "ko")).toBe("한마디");
    expect(spotBlurb(spot, "zh")).toBe("中文");
    expect(spotBlurb(spot, "ja")).toBe("日本語");
    expect(spotBlurb(spot, "zht")).toBe("繁體");
  });

  it("서버 DB 가 옛 모양이라 그 언어 소개가 비면 영어 → 한국어 순으로 대신한다", () => {
    expect(spotBlurb({ ...spot, blurb_ja: "" }, "ja")).toBe("English");
    expect(spotBlurb({ tip_ko: "한마디", blurb_en: "", blurb_zh: "", blurb_ja: "", blurb_zht: "" }, "zh")).toBe("한마디");
  });
});
