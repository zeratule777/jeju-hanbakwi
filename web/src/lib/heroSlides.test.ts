import { describe, expect, it } from "vitest";
import { HERO_SLIDES, slideCounter, slidesStartingAt, stepIndex } from "./heroSlides";

describe("stepIndex", () => {
  it("다음으로 넘긴다", () => {
    expect(stepIndex(0, 4, 1)).toBe(1);
  });

  it("끝에서 다음이면 처음으로 돌아간다", () => {
    expect(stepIndex(3, 4, 1)).toBe(0);
  });

  it("처음에서 이전이면 끝으로 간다", () => {
    expect(stepIndex(0, 4, -1)).toBe(3);
  });

  it("사진이 없으면 0", () => {
    expect(stepIndex(2, 0, 1)).toBe(0);
  });
});

describe("slideCounter", () => {
  it("1부터 세어 보여 준다", () => {
    expect(slideCounter(0, 4)).toBe("1 / 4");
    expect(slideCounter(3, 4)).toBe("4 / 4");
  });
});

describe("HERO_SLIDES", () => {
  it("모든 사진에 저작자와 원본 주소가 있다 (라이선스 조건)", () => {
    for (const slide of HERO_SLIDES) {
      expect(slide.credit).not.toBe("");
      expect(slide.sourceUrl.startsWith("https://commons.wikimedia.org/")).toBe(true);
      expect(slide.src.startsWith("/hero/")).toBe(true);
    }
  });
});

describe("slidesStartingAt", () => {
  const slides = [{ src: "a" }, { src: "b" }, { src: "c" }];

  it("고른 사진을 맨 앞으로, 나머지 순서는 그대로", () => {
    expect(slidesStartingAt(slides, "b").map((s) => s.src)).toEqual(["b", "c", "a"]);
    expect(slidesStartingAt(slides, "a")).toBe(slides);
  });

  it("없는 사진이면 원래 순서, 원본은 바꾸지 않음", () => {
    expect(slidesStartingAt(slides, "zzz")).toBe(slides);
    slidesStartingAt(slides, "c");
    expect(slides.map((s) => s.src)).toEqual(["a", "b", "c"]);
  });
});
