import { describe, expect, it } from "vitest";
import { SECTION_STAMPS, stampFor, stampStyle } from "./sectionStamps";

describe("구역 도장", () => {
  it("여행자 화면의 다섯 구역에 도장이 있다", () => {
    expect(Object.keys(SECTION_STAMPS).sort()).toEqual(["demo", "foods", "popular", "time", "zones"]);
  });

  it("구역마다 잉크가 다르다", () => {
    const inks = Object.values(SECTION_STAMPS).map((s) => s.ink);
    expect(new Set(inks).size).toBe(inks.length);
  });

  it("기울기는 손으로 찍은 정도(-15 ~ 15도)", () => {
    for (const s of Object.values(SECTION_STAMPS)) {
      expect(Math.abs(s.tilt)).toBeLessThanOrEqual(15);
    }
  });

  it("표에 없는 구역은 기본 도장", () => {
    expect(stampFor("새-구역")).toEqual({ ink: "blue", tilt: -6 });
    expect(stampFor("zones")).toEqual({ ink: "violet", tilt: 8 });
  });

  it("CSS 변수는 globals.css 의 --stamp-* 를 가리킨다", () => {
    expect(stampStyle({ ink: "green", tilt: -4 })).toEqual({ "--ink": "var(--stamp-green)", "--tilt": "-4deg" });
  });
});
