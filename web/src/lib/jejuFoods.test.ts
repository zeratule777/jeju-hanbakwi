// 제주 향토 음식 데이터가 약속(사진 필수 · 소리 나는 대로 · 언어별 재료)을 지키는지 확인합니다.
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FOREIGN_LANGS, type PageLang } from "./i18n/lang";
import { messagesFor } from "./i18n/messages";
import { FOOD_FLAGS, FOOD_WHENS, JEJU_FOODS, SKIPPABLE_FLAGS, foodGalleryItems, foodIngredients, foodRows, isSkipped, photoCredit, toggleFlag, type FoodFlag, type JejuFood } from "./jejuFoods";

const PUBLIC = path.resolve(import.meta.dirname, "../../public");
const ALL: PageLang[] = ["ko", ...FOREIGN_LANGS];
const HANGUL = /\p{Script=Hangul}/u;

describe("제주 향토 음식 데이터", () => {
  it("14가지, id 는 겹치지 않는다", () => {
    expect(JEJU_FOODS).toHaveLength(14);
    expect(new Set(JEJU_FOODS.map((food) => food.id)).size).toBe(JEJU_FOODS.length);
  });

  it("사진은 필수: 파일이 있고 저작자 · 라이선스 · 원본 주소가 있다", () => {
    for (const food of JEJU_FOODS) {
      expect(existsSync(path.join(PUBLIC, food.photo.src)), `${food.ko} 사진 파일`).toBe(true);
      expect(food.photo.author && food.photo.license, food.ko).toBeTruthy();
      expect(food.photo.sourceUrl).toMatch(/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|tong\.visitkorea\.or\.kr\/)/);
    }
  });

  it("갤러리: 대표 사진과 합쳐 2~5장, 파일 · 출처가 있고 같은 사진이 겹치지 않는다", () => {
    const withGallery = JEJU_FOODS.filter((food) => food.gallery?.length);
    expect(withGallery.length).toBe(12);
    for (const food of withGallery) {
      const photos = [food.photo, ...food.gallery!];
      expect(photos.length, food.ko).toBeGreaterThanOrEqual(2);
      expect(photos.length, food.ko).toBeLessThanOrEqual(5);
      expect(new Set(photos.map((photo) => photo.src)).size, food.ko).toBe(photos.length);
      for (const photo of food.gallery!) {
        expect(existsSync(path.join(PUBLIC, photo.src)), photo.src).toBe(true);
        expect(photo.src.startsWith(`/foreigner-foods/${food.id}-`), photo.src).toBe(true);
        expect(photo.author && photo.license, photo.src).toBeTruthy();
        expect(photo.sourceUrl).toMatch(/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|tong\.visitkorea\.or\.kr\/)/);
      }
    }
  });

  it("foodGalleryItems: 대표 사진이 맨 앞, 사진마다 '저작자 · 라이선스' 출처", () => {
    const momguk = JEJU_FOODS.find((food) => food.id === "momguk")!;
    const items = foodGalleryItems(momguk);
    expect(items).toHaveLength(1 + momguk.gallery!.length);
    expect(items[0]).toEqual({ src: momguk.photo.src, credit: photoCredit(momguk.photo), sourceUrl: momguk.photo.sourceUrl });
    expect(items[1].credit).toBe("한국관광공사 김지호 · 공공누리 제1유형");
    // 갤러리가 없는 음식은 대표 사진 한 장
    const bing = JEJU_FOODS.find((food) => food.id === "bing-tteok")!;
    expect(foodGalleryItems(bing)).toHaveLength(1);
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

describe("언제 먹나 · 도전 단계 · 표시", () => {
  it("네 줄(아침 · 한 끼 · 함께 나눠 · 간식)로 나뉘고, 줄 안은 쉬운 단계부터", () => {
    const rows = foodRows(JEJU_FOODS);
    expect(rows.map((row) => row.when)).toEqual([...FOOD_WHENS]);
    expect(rows.map((row) => row.foods.map((food) => food.id))).toEqual([
      ["gogi-guksu", "jeonbok-juk", "seonge-miyeokguk"],
      ["haemul-ttukbaegi", "bomal-kalguksu", "momguk", "jari-mulhoe", "hanchi-mulhoe"],
      ["okdom-gui", "dombe-gogi", "galchi-jorim", "godeungeo-hoe"],
      ["omegi-tteok", "bing-tteok"],
    ]);
    for (const row of rows) {
      const levels = row.foods.map((food) => food.level);
      expect(levels, row.when).toEqual([...levels].sort());
    }
  });

  it("단계는 고르게 5 · 5 · 4, 표시는 아는 것만 · 겹치지 않게", () => {
    const count = (level: number) => JEJU_FOODS.filter((food) => food.level === level).length;
    expect([count(1), count(2), count(3)]).toEqual([5, 5, 4]);
    for (const food of JEJU_FOODS) {
      expect(food.flags.every((flag) => FOOD_FLAGS.includes(flag)), food.ko).toBe(true);
      expect(new Set(food.flags).size, food.ko).toBe(food.flags.length);
      // '고기 · 해산물 없음'은 돼지고기 · 해산물 표시와 함께 붙을 수 없음
      if (food.flags.includes("noMeat")) expect(food.flags.some((flag) => flag === "pork" || flag === "seafood"), food.ko).toBe(false);
    }
    // 날것은 물회 둘과 고등어회
    expect(JEJU_FOODS.filter((food) => food.flags.includes("raw")).map((food) => food.ko)).toEqual(["자리물회", "한치물회", "고등어회"]);
  });

  it("빼고 보기: 고른 표시가 하나라도 있으면 흐리게, 다시 누르면 풀림", () => {
    const galchi = JEJU_FOODS.find((food) => food.id === "galchi-jorim")!;
    const none = new Set<FoodFlag>();
    expect(isSkipped(galchi, none)).toBe(false);
    const spicy = toggleFlag(none, "spicy");
    expect(isSkipped(galchi, spicy)).toBe(true);
    expect(none.size, "원래 Set 은 그대로").toBe(0);
    expect(toggleFlag(spicy, "spicy").size).toBe(0);
    expect(SKIPPABLE_FLAGS).not.toContain("noMeat");
  });

  it("돼지고기 · 해산물을 빼면 아침 · 한 끼 줄이 모두 흐려지고 간식 줄은 남는다", () => {
    const skip = new Set<FoodFlag>(["pork", "seafood"]);
    const rows = foodRows(JEJU_FOODS);
    const visible = (when: string) => rows.find((row) => row.when === when)!.foods.filter((food) => !isSkipped(food, skip)).map((food) => food.id);
    expect(visible("morning")).toEqual([]);
    expect(visible("meal")).toEqual([]);
    expect(visible("snack")).toEqual(["omegi-tteok", "bing-tteok"]);
  });

  it("모든 화면 언어에 줄 · 단계 · 표시 문구가 있다", () => {
    for (const lang of ALL) {
      const t = messagesFor(lang).foods;
      for (const when of FOOD_WHENS) expect(t.whens[when].title && t.whens[when].sub, `${lang} ${when}`).toBeTruthy();
      for (const level of [1, 2, 3] as const) expect(t.levels[level], `${lang} ${level}`).toBeTruthy();
      for (const flag of FOOD_FLAGS) expect(t.flags[flag], `${lang} ${flag}`).toBeTruthy();
      expect(t.skipLabel && t.skipped && t.rowEmpty && t.flagNote && t.levelLabel, lang).toBeTruthy();
    }
  });
});
