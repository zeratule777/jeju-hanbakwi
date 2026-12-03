// 외국인 아이디어 화면 첫머리의 큰 사진들과, 넘기기 계산.
// 사진은 위키미디어 공용의 CC 라이선스 사진입니다(docs/photo-credits.md). 라이선스 조건대로 화면에 저작자를 꼭 표시합니다.

export type HeroSlide = {
  src: string; // web/public 기준 주소
  ko: string;
  en: string;
  zh: string; // 중국어(간체)
  ja: string; // 일본어
  zht: string; // 중국어(번체)
  line: string; // 사진 위에 얹는 한 줄
  credit: string; // 저작자 · 라이선스
  sourceUrl: string;
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/hero/S019.jpg",
    ko: "동문재래시장",
    en: "Dongmun Market", zh: "东门市场", ja: "東門市場", zht: "東門市場",
    line: "한글 간판이 가득한 시장에서도",
    credit: "thddbwnd · CC BY 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Jeju_dongmun_market_4.JPG",
  },
  {
    src: "/hero/S004.jpg",
    ko: "협재해수욕장",
    en: "Hyeopjae Beach", zh: "挟才海水浴场", ja: "挟才海水浴場", zht: "挾才海水浴場",
    line: "버스로 한참 가는 서쪽 바다까지",
    // 명소 카드의 S004(흐리고 뭉개진 휴대폰 사진) 대신, 화면 가득 늘려도 또렷한 맑은 날 사진을 씁니다
    credit: "Engin Cukuroglu · CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Jeju_Island_Hyeopje_Beach.jpg",
  },
  {
    src: "/hero/S001.jpg",
    ko: "성산일출봉",
    en: "Sunrise Peak", zh: "城山日出峰", ja: "城山日出峰", zht: "城山日出峰",
    line: "해 뜨는 동쪽 끝 봉우리까지",
    credit: "Korea.net / Korean Culture and Information Service · CC BY-SA 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg",
  },
  {
    src: "/hero/S016.jpg",
    ko: "새별오름",
    en: "Saebyeol Oreum", zh: "晓星岳", ja: "セビョルオルム", zht: "曉星岳",
    line: "이름도 낯선 '오름' 길까지",
    credit: "Grapesurgeon · CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_03.jpg",
  },
];

/** 다음(+1)·이전(-1) 사진 번호. 끝에서 넘기면 처음으로, 처음에서 뒤로 가면 끝으로 돌아갑니다. */
/**
 * 고른 사진이 맨 앞에 오도록 순서를 돌립니다(나머지 순서는 그대로). 그 사진이 없으면 원래 순서.
 * 언어별 화면마다 첫 사진을 다르게 보여 줄 때 씁니다. 원본 배열은 바꾸지 않습니다.
 */
export function slidesStartingAt<T extends { src: string }>(slides: T[], firstSrc: string): T[] {
  const at = slides.findIndex((slide) => slide.src === firstSrc);
  return at <= 0 ? slides : [...slides.slice(at), ...slides.slice(0, at)];
}

export function stepIndex(index: number, count: number, step: number): number {
  if (count <= 0) return 0;
  return (((index + step) % count) + count) % count;
}

/** 화면에 보일 "1 / 4" 표시 */
export function slideCounter(index: number, count: number): string {
  return count <= 0 ? "0 / 0" : `${index + 1} / ${count}`;
}
