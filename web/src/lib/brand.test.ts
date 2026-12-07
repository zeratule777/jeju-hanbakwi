// 홈 여권(PassportHub)에 쓰는 문구가 언어마다 빠짐없이 있는지 확인합니다.
import { describe, expect, it } from "vitest";
import { ADMIN_NAV_ITEM, HOME_HUB, LANG_CARDS, NAV_ITEMS } from "./brand";
import { FOREIGN_LANGS } from "./i18n/lang";

const HANGUL = /[가-힣]/;

describe("홈 여권 문구", () => {
  it("언어마다 도장 인사가 있고, 그 언어 글자로만 쓴다(한글 없음)", () => {
    for (const lang of FOREIGN_LANGS) {
      const stamp = LANG_CARDS[lang].stamp;
      expect(stamp.length).toBeGreaterThan(0);
      expect(HANGUL.test(stamp)).toBe(false);
    }
  });

  it("도장 인사는 언어마다 다르다(간체 · 번체도 구별)", () => {
    const stamps = FOREIGN_LANGS.map((lang) => LANG_CARDS[lang].stamp);
    expect(new Set(stamps).size).toBe(stamps.length);
  });

  it("표지 인사는 제주 말, 도장 면 제목이 있다", () => {
    expect(HOME_HUB.hello).toBe("혼저옵서예!");
    expect(HOME_HUB.helloMeaning).toContain("어서 오세요");
    expect(HOME_HUB.visasTitle.length).toBeGreaterThan(0);
  });

  it("판독 줄은 진짜 여권처럼 대문자 · 숫자 · < 만, 두 줄 같은 길이", () => {
    expect(HOME_HUB.mrz).toHaveLength(2);
    for (const line of HOME_HUB.mrz) expect(line).toMatch(/^[A-Z0-9<]+$/);
    expect(HOME_HUB.mrz[0].length).toBe(HOME_HUB.mrz[1].length);
  });
});

describe("관리자 메뉴 칸", () => {
  it("/admin 으로 가고, 하단 탭 목록(NAV_ITEMS)은 2칸 그대로다", () => {
    expect(ADMIN_NAV_ITEM.href).toBe("/admin");
    expect(NAV_ITEMS).toHaveLength(2);
    expect(NAV_ITEMS.map((item) => item.href as string)).not.toContain("/admin");
  });
});
