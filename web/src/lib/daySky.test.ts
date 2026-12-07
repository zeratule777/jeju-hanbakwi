import { describe, expect, it } from "vitest";
import { SKY_FADE_MS, SKY_STARS, skyOpacity } from "./daySky";

describe("낮 · 밤 하늘", () => {
  it("낮에는 낮 하늘만, 밤에는 밤 하늘만 보인다", () => {
    expect(skyOpacity("day")).toEqual({ day: 1, night: 0 });
    expect(skyOpacity("night")).toEqual({ day: 0, night: 1 });
  });

  it("별은 글자 줄을 피해 띠 위 · 아래 여백(10% 이하 · 88% 이상)에만", () => {
    for (const star of SKY_STARS) expect(star.y <= 10 || star.y >= 88).toBe(true);
  });

  it("별은 띠 안에 있고 오른쪽 해 · 달 자리를 비운다", () => {
    expect(SKY_STARS.length).toBeGreaterThan(4);
    for (const star of SKY_STARS) {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThan(84);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThanOrEqual(100);
    }
  });

  it("바뀌는 시간은 1.2초", () => {
    expect(SKY_FADE_MS).toBe(1200);
  });
});
