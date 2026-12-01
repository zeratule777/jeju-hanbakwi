import { describe, expect, it } from "vitest";
import { atEnd, nearestIndex } from "./swipe";

describe("nearestIndex", () => {
  it("처음에는 0번", () => {
    expect(nearestIndex(0, 300, 3)).toBe(0);
  });

  it("반 칸 넘게 밀면 다음 카드", () => {
    expect(nearestIndex(160, 300, 3)).toBe(1);
    expect(nearestIndex(140, 300, 3)).toBe(0);
  });

  it("범위를 넘지 않는다", () => {
    expect(nearestIndex(5000, 300, 3)).toBe(2);
    expect(nearestIndex(-20, 300, 3)).toBe(0);
  });

  it("카드가 없거나 폭이 0이면 0", () => {
    expect(nearestIndex(100, 300, 0)).toBe(0);
    expect(nearestIndex(100, 0, 3)).toBe(0);
  });
});

describe("atEnd", () => {
  it("오른쪽 끝에 닿으면 참", () => {
    expect(atEnd(600, 400, 1000)).toBe(true);
    expect(atEnd(599.5, 400, 1000)).toBe(true);
  });

  it("아직 남아 있으면 거짓", () => {
    expect(atEnd(300, 400, 1000)).toBe(false);
  });
});
