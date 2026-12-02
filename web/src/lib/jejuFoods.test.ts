// 제주 향토 음식 데이터가 약속(사진 필수 · 소리 나는 대로 · 언어별 재료)을 지키는지 확인합니다.
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOREIGN_LANGS, type PageLang } from "./i18n/lang";
import { messagesFor } from "./i18n/messages";
import { JEJU_FOODS, foodIngredients, photoCredit, type JejuFood } from "./jejuFoods";

const PUBLIC = path.resolve(import.meta.dirname, "../../public");
const ALL: PageLang[] = ["ko", ...FOREIGN_LANGS];
const HANGUL = /\p{Script=Hangul}/u;

describe("제주 향토 음식 데이터", () => {
  it("10가지, id 는 겹치지 않는다", () => {
    expect(JEJU_FOODS).toHaveLength(10);
    expect(new Set(JEJU_FOODS.map((food) => food.id)).size).toBe(JEJU_FOODS.length);
  });

  it("사진은 필수: 파일이 있고 저작자 · 라이선스 · 원본 주소가 있다", () => {
    for (const food of JEJU_FOODS) {
      expect(existsSync(path.join(PUBLIC, food.photo.src)), `${food.ko} 사진 파일`).toBe(true);
      expect(food.photo.author && food.photo.license, food.ko).toBeTruthy();
      expect(food.photo.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it("이름은 뜻이 아니라 소리 나는 대로 적었다", () => {
    for (const food of JEJU_FOODS) {
      // 영어: 로마자만(예: Momguk, Gogi-guksu). 'soup' 같은 뜻 낱말이 끼지 않게 띄어쓰기도 없음.
      expect(food.sounds.en, food.ko).toMatch(/^[A-Z][a-z]+(-[a-z]+)*$/);
      // 일본어: 가타카나만
      expect(food.sounds.ja, food.ko).toMatch(/^[\p{Script=Katakana}ー]+$/u);
      // 중국어: 소리를 빌린 한자만
      expect(food.sounds.zh, food.ko).toMatch(/^\p{Script=Han}+$/u);
      expect(food.sounds.zht, food.ko).toMatch(/^\p{Script=Han}+$/u);
    }
  });

  it("주요 재료가 모든 언어에 같은 개수로 있고, 외국어 재료에 한글이 남지 않았다", () => {
    for (const food of JEJU_FOODS) {
      const count = food.ingredients.ko.length;
      expect(count, food.ko).toBeGreaterThan(0);
      for (const lang of FOREIGN_LANGS) {
        expect(food.ingredients[lang], `${food.ko} ${lang}`).toHaveLength(count);
        for (const item of food.ingredients[lang]) expect(HANGUL.test(item), `${food.ko} ${lang}: ${item}`).toBe(false);
      }
    }
  });
});

describe("foodIngredients (화면 언어의 재료 고르기)", () => {
  const momguk = JEJU_FOODS[0];

  it("화면 언어의 재료를 고른다", () => {
    expect(foodIngredients(momguk, "ja")).toBe(momguk.ingredients.ja);
    expect(foodIngredients(momguk, "ko")).toBe(momguk.ingredients.ko);
  });

  it("그 언어가 비면 영어 → 한국어 순으로 대신한다", () => {
    const noJa: JejuFood = { ...momguk, ingredients: { ...momguk.ingredients, ja: [] } };
    expect(foodIngredients(noJa, "ja")).toBe(momguk.ingredients.en);
    const onlyKo: JejuFood = { ...momguk, ingredients: { ko: ["모자반"], en: [], zh: [], zht: [], ja: [] } };
    expect(foodIngredients(onlyKo, "zh")).toEqual(["모자반"]);
  });
});

it("사진 저작자 표시 한 줄", () => {
  expect(photoCredit({ src: "/x.jpg", author: "공석배", license: "CC BY 4.0", sourceUrl: "" })).toBe("공석배 · CC BY 4.0");
});

describe("음식 칸 문구", () => {
  it("모든 화면 언어에 제목 · 안내 · 음식 갈래 이름이 있다", () => {
    for (const lang of ALL) {
      const t = messagesFor(lang).foods;
      expect(t.title && t.short && t.lead && t.tapHint && t.ingredients, lang).toBeTruthy();
      for (const food of JEJU_FOODS) expect(t.kinds[food.kind], `${lang} ${food.kind}`).toBeTruthy();
    }
  });

  it("외국어 화면 문구에 한국어를 그대로 두지 않았다", () => {
    for (const lang of FOREIGN_LANGS) {
      const t = messagesFor(lang).foods;
      for (const text of [t.title, t.lead, t.tapHint, t.ingredients, ...Object.values(t.kinds)]) {
        expect(HANGUL.test(text), `${lang}: "${text}"`).toBe(false);
      }
    }
  });
});
