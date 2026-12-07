// 언어별 여행자 화면의 색(globals.css 의 [data-theme="…"])이 읽기 쉬운지 확인합니다.
// 기준: 글자와 바탕의 밝기 대비 4.5:1 이상 (웹 접근성 지침 WCAG AA, 보통 크기 글자).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HERO_SLIDES } from "./heroSlides";
import { FOREIGN_LANGS, LANG_META } from "./i18n/lang";

const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf-8");

/** [data-theme="ja"] { --color-primary: #1e3a6e; … } 에서 토큰 값을 꺼냅니다. */
function themeTokens(lang: string): Record<string, string> {
  // String.raw: 정규식의 \[ \s 같은 역슬래시를 문자열이 먹지 않게 그대로 둡니다.
  const block = css.match(new RegExp(String.raw`\[data-theme="${lang}"\]\s*\{([^}]*)\}`))?.[1] ?? "";
  return Object.fromEntries([...block.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

/** 색의 상대 밝기 (WCAG 공식) */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const INK = "#1f2430";
const WHITE = "#ffffff";

describe("언어별 바탕 · 강조색", () => {
  it("대비 계산이 맞다 (흰색 대 검정 21:1)", () => {
    expect(contrast("#000000", WHITE)).toBeCloseTo(21, 0);
  });

  for (const lang of FOREIGN_LANGS) {
    it(`${lang}: 여섯 토큰이 모두 있고 읽기 쉽다`, () => {
      const t = themeTokens(lang);
      expect(Object.keys(t).sort()).toEqual(["line", "muted", "primary", "primary-dark", "sand", "secondary"]);
      expect(contrast(WHITE, t.primary), "버튼의 흰 글자").toBeGreaterThanOrEqual(4.5);
      expect(contrast(WHITE, t["primary-dark"]), "버튼 눌림의 흰 글자").toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.secondary, t.sand), "바탕 위 링크 글자").toBeGreaterThanOrEqual(4.5);
      expect(contrast(INK, t.sand), "바탕 위 본문").toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.muted, t.sand), "바탕 위 보조 글자").toBeGreaterThanOrEqual(4.5);
    });
  }

  it("언어마다 바탕 무늬가 있다", () => {
    for (const lang of FOREIGN_LANGS) {
      expect(css, lang).toMatch(new RegExp(String.raw`\[data-theme="${lang}"\] \.lang-backdrop \{[^}]*background-image`));
    }
  });

  it("홈은 감귤 무늬 바탕이 있고, 귤 위에 겹친 보조 글자도 읽기 쉽다", () => {
    expect(css).toMatch(/\.home-backdrop \{[^}]*background-image:[^}]*f26b1d/);
    // 귤(#f26b1d)을 투명도 opacity 로 바탕(#faf7f2) 위에 칠한 색 = 글자가 겹칠 수 있는 가장 진한 자리
    const opacity = Number(css.match(/\.home-backdrop \{[^}]*?opacity='([.\d]+)'/)?.[1]);
    expect(opacity).toBeGreaterThan(0);
    const mix = (a: number, b: number) => Math.round(a * (1 - opacity) + b * opacity);
    const [sand, orange] = [[0xfa, 0xf7, 0xf2], [0xf2, 0x6b, 0x1d]];
    const blended = "#" + sand.map((c, i) => mix(c, orange[i]).toString(16).padStart(2, "0")).join("");
    const muted = css.match(/\.home-page \{[^}]*--color-muted:\s*(#[0-9a-f]{6})/i)?.[1] ?? "";
    expect(contrast(muted, blended), `보조 글자 ${muted} 대 귤 자리 ${blended}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(INK, blended), "본문").toBeGreaterThanOrEqual(4.5);
  });

  it("언어마다 첫 사진이 다르고, 모두 있는 사진이다", () => {
    const firsts = FOREIGN_LANGS.map((lang) => LANG_META[lang].heroFirst);
    expect(new Set(firsts).size).toBe(FOREIGN_LANGS.length);
    for (const src of firsts) expect(HERO_SLIDES.some((slide) => slide.src === src), src).toBe(true);
  });
});

// 섹션 제목(PageSection)은 검정 대신 강조색의 진한 쪽(primary-dark)으로 칠합니다.
// 큰 글자(24px 이상 굵게)는 WCAG 기준이 3:1 이라 바탕(sand)과 3:1 이상이면 읽기에 충분합니다.
describe("섹션 제목 색(primary-dark)", () => {
  const root = Object.fromEntries(
    [...(css.match(/@theme\s*\{([^}]*)\}/)?.[1] ?? "").matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
  );
  it("한국어 견본(기본 색): 바탕과 3:1 이상", () => {
    expect(contrast(root["primary-dark"], root["sand"])).toBeGreaterThanOrEqual(3);
  });
  for (const lang of FOREIGN_LANGS) {
    it(`${lang}: 바탕과 3:1 이상`, () => {
      const tokens = themeTokens(lang);
      expect(contrast(tokens["primary-dark"], tokens["sand"])).toBeGreaterThanOrEqual(3);
    });
  }
});

// 구역 머리 도장(SectionStamp)의 잉크: 언어와 상관없이 같은 색이라, 어느 화면 바탕(sand)에서도 또렷해야 합니다.
describe("구역 도장 잉크(--stamp-*)", () => {
  const inks = Object.fromEntries(
    [...(css.match(/:root\s*\{([^}]*--stamp-[^}]*)\}/)?.[1] ?? "").matchAll(/--stamp-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
  );
  const root = Object.fromEntries(
    [...(css.match(/@theme\s*\{([^}]*)\}/)?.[1] ?? "").matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]),
  );
  const sands = [root["sand"], ...FOREIGN_LANGS.map((lang) => themeTokens(lang)["sand"])];

  it("다섯 잉크가 모두 있다 (lib/sectionStamps.ts 와 같은 이름)", () => {
    expect(Object.keys(inks).sort()).toEqual(["blue", "brown", "green", "red", "violet"]);
  });
  for (const [name, ink] of Object.entries(inks)) {
    it(`${name}: 모든 바탕과 4.5:1 이상`, () => {
      for (const sand of sands) expect(contrast(ink, sand), sand).toBeGreaterThanOrEqual(4.5);
    });
  }
});

// 밤을 고르면 낮 · 밤 일정 칸이 어두워집니다(--night-*). 글자는 어두운 칸 어디서나 4.5:1, 고른 칸 테두리(등불 귤빛)는 3:1 이상.
describe("밤 일정 칸(--night-*)", () => {
  const vars = Object.fromEntries([...css.matchAll(/--(night-[\w-]+|sky-sun):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
  const grounds = ["night-panel", "night-card", "night-card-on"].map((k) => vars[k]);

  it("밤 색이 모두 있다", () => {
    for (const k of ["night-panel", "night-card", "night-card-on", "night-line", "night-ink", "night-muted", "night-chip", "night-chip-ink", "sky-sun"]) {
      expect(vars[k], k).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
  it("이름 · 팁(night-ink) · 시간 · 뜻(night-muted)이 어두운 바탕 셋 모두와 4.5:1 이상", () => {
    for (const ground of grounds) {
      expect(contrast(vars["night-ink"], ground)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(vars["night-muted"], ground)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("권역 칩 글자가 칩 바탕과 4.5:1 이상", () => {
    expect(contrast(vars["night-chip-ink"], vars["night-chip"])).toBeGreaterThanOrEqual(4.5);
  });
  it("고른 칸 테두리 · 등불(sky-sun)이 칸 바탕과 3:1 이상", () => {
    for (const ground of grounds) expect(contrast(vars["sky-sun"], ground)).toBeGreaterThanOrEqual(3);
  });
});
