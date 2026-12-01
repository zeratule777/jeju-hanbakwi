// 외국인 여행자 화면의 언어.
// ko 는 원래의 한국어 화면(/foreigner), 나머지 넷은 홈에서 고르는 언어별 화면(/foreigner/en · zh · zht · ja)입니다.
// 이 언어들을 고른 까닭: 2025년 제주 외국인 관광객은 중국 70.2% · 대만 10.4% · 일본 3.7% 순이고(홍콩 약 2.2%),
// 영어는 그 밖의 여러 나라 사람이 함께 읽을 수 있기 때문입니다.
// zh = 중국어 간체(중국 본토), zht = 중국어 번체(대만 · 홍콩). 같은 중국어라도 글자가 달라 따로 둡니다.
import type { MapLang } from "../googleMap";

export type ForeignLang = "en" | "zh" | "zht" | "ja";
export type PageLang = "ko" | ForeignLang;

export const FOREIGN_LANGS: ForeignLang[] = ["en", "zh", "zht", "ja"];

/** en · zh · zht · ja 네 이름을 가진 데이터(명소 이름, 한마디 뜻 등) */
export type Translated = Record<ForeignLang, string>;

type LangMeta = {
  native: string; // 그 언어로 쓴 언어 이름 (고르는 버튼에 씀)
  htmlLang: string; // 화면 글자에 붙일 lang 값 (브라우저 · 화면 읽기 프로그램이 발음 · 글꼴을 고름)
  path: string; // 이 언어 화면의 주소
  shows: ForeignLang[]; // 한글 옆에 함께 보여 줄 뜻(번역)
  mapLangs: MapLang[]; // 지도 글자 언어 버튼 (첫째가 기본)
  heroFirst: string; // 첫머리 큰 사진 가운데 처음 보여 줄 사진(web/public 주소) — 화면마다 첫인상을 다르게
};

export const LANG_META: Record<PageLang, LangMeta> = {
  // 한국어 화면은 모든 언어를 보여 주는 '견본'이라 뜻도 모두 둡니다.
  ko: { native: "한국어", htmlLang: "ko", path: "/foreigner", shows: ["en", "zh", "zht", "ja"], mapLangs: ["en", "zh-CN", "zh-TW", "ja", "ko"], heroFirst: "/hero/S019.jpg" },
  // 외국어 화면은 그 언어 하나 + 기사님께 보여 줄 한국어만 둡니다(글이 너무 많지 않게).
  en: { native: "English", htmlLang: "en", path: "/foreigner/en", shows: ["en"], mapLangs: ["en", "ko"], heroFirst: "/hero/S004.jpg" },
  zh: { native: "简体中文", htmlLang: "zh-Hans", path: "/foreigner/zh", shows: ["zh"], mapLangs: ["zh-CN", "ko"], heroFirst: "/hero/S019.jpg" },
  zht: { native: "繁體中文", htmlLang: "zh-Hant", path: "/foreigner/zht", shows: ["zht"], mapLangs: ["zh-TW", "ko"], heroFirst: "/hero/S016.jpg" },
  ja: { native: "日本語", htmlLang: "ja", path: "/foreigner/ja", shows: ["ja"], mapLangs: ["ja", "ko"], heroFirst: "/hero/S001.jpg" },
};

/** 주소의 [lang] 값이 우리가 만든 언어인지. 아니면 404 로 보냅니다. */
export function isForeignLang(value: string): value is ForeignLang {
  return (FOREIGN_LANGS as string[]).includes(value);
}

/**
 * 주소에서 언어별 화면의 언어를 찾습니다. 머리글이 이 값으로 메뉴 언어를 고릅니다.
 * "/foreigner/ja" · "/foreigner/ja/..." → "ja", 그 밖(홈 · 한국어 견본 · 탐색 …) → null
 */
export function langFromPath(pathname: string): ForeignLang | null {
  const [, first, second] = pathname.split("/");
  return first === "foreigner" && second && isForeignLang(second) ? second : null;
}

/** 시간(분)을 시 · 분으로 나눕니다. 90 → { hours: 1, rest: 30 } */
export function splitMinutes(minutes: number): { hours: number; rest: number } {
  return { hours: Math.floor(minutes / 60), rest: minutes % 60 };
}
