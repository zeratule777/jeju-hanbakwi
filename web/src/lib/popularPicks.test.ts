// '이 나라 여행자에게 인기' 데이터가 화면에 쓸 수 있는 모양인지 확인합니다.
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOREIGNER_SPOTS } from "./foreignerSpots";
import { FOREIGN_LANGS } from "./i18n/lang";
import { POPULAR, pickKoreanName, pickPhoto, pickSpot, type PopularPick } from "./popularPicks";

const PUBLIC = path.resolve(import.meta.dirname, "../../public");

const HANGUL = /\p{Script=Hangul}/u;
// 일부러 한국어를 넣은 곳: 그대로 따라 말하라고 적은 한마디(이거 주세요 · 카드 돼요?)와 '오름' 같은 고유어
const ALLOWED_HANGUL = /이거 주세요|카드 돼요\?|오름/g;

describe("POPULAR (언어권별 인기 추천)", () => {
  for (const lang of FOREIGN_LANGS) {
    const section = POPULAR[lang];

    it(`${lang}: 제목 · 설명 · 근거와 추천 4곳 이상`, () => {
      expect(section.title && section.short && section.lead && section.source).toBeTruthy();
      expect(section.picks.length).toBeGreaterThanOrEqual(4);
      expect(new Set(section.picks.map((p) => p.id)).size).toBe(section.picks.length);
    });

    it(`${lang}: 모든 추천에 한글 이름 · 그 언어 이름 · 지도 검색어 · 이유가 있다`, () => {
      for (const pick of section.picks) {
        expect(pickKoreanName(pick), pick.id).toMatch(HANGUL);
        expect(pick.local && pick.mapQuery && pick.reason, pick.id).toBeTruthy();
        if (pick.spotId) expect(pickSpot(pick), `${pick.id} → ${pick.spotId} 가 명소 20곳에 없음`).not.toBeNull();
        else expect(pick.ko, `${pick.id}: 명소가 아니면 ko 가 필요`).toBeTruthy();
      }
    });

    it(`${lang}: 모든 추천에 사진이 있고, 파일 · 저작자 · 원본 주소가 있다`, () => {
      for (const pick of section.picks) {
        const photo = pickPhoto(pick);
        expect(photo, `${pick.id} 사진 없음`).not.toBeNull();
        expect(existsSync(path.join(PUBLIC, photo!.src)), `${pick.id} ${photo!.src}`).toBe(true);
        expect(photo!.author && photo!.license && photo!.sourceUrl, pick.id).toBeTruthy();
      }
    });

    it(`${lang}: 안내 글은 그 언어로 (한국어를 그대로 두지 않음)`, () => {
      for (const text of [section.title, section.lead, section.source, ...section.picks.flatMap((p) => [p.local, p.reason])]) {
        expect(HANGUL.test(text.replace(ALLOWED_HANGUL, "")), `${lang}: "${text}"`).toBe(false);
      }
    });
  }

  it("언어권마다 추천이 다르다(같은 목록을 복사하지 않음)", () => {
    const signature = (picks: PopularPick[]) => picks.map((p) => p.spotId ?? p.ko).join(",");
    const all = FOREIGN_LANGS.map((lang) => signature(POPULAR[lang].picks));
    expect(new Set(all).size).toBe(FOREIGN_LANGS.length);
  });

  it("pickSpot 은 명소가 아닌 체험 · 음식이면 null", () => {
    const horse = POPULAR.ja.picks.find((p) => p.id === "ja-horse")!;
    expect(pickSpot(horse)).toBeNull();
    expect(pickKoreanName(horse)).toBe("제주 승마체험");
    const haenyeo = POPULAR.zht.picks.find((p) => p.id === "zht-haenyeo")!;
    expect(pickSpot(haenyeo)).toBe(FOREIGNER_SPOTS.find((s) => s.id === "haenyeo"));
  });
});
