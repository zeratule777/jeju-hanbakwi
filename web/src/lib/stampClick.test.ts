import { describe, expect, it } from "vitest";
import { shouldPlayStamp, STAMP_NAV_DELAY_MS, type ClickInfo } from "./stampClick";

const plain: ClickInfo = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, reducedMotion: false };

describe("홈 언어 도장 누르기", () => {
  it("보통 클릭이면 찍히는 것을 보여 주고 넘어간다", () => {
    expect(shouldPlayStamp(plain)).toBe(true);
  });

  it("새 탭 · 새 창으로 여는 클릭은 바로 넘긴다", () => {
    expect(shouldPlayStamp({ ...plain, ctrlKey: true })).toBe(false);
    expect(shouldPlayStamp({ ...plain, metaKey: true })).toBe(false);
    expect(shouldPlayStamp({ ...plain, shiftKey: true })).toBe(false);
    expect(shouldPlayStamp({ ...plain, altKey: true })).toBe(false);
    expect(shouldPlayStamp({ ...plain, button: 1 })).toBe(false);
  });

  it("동작 줄이기를 켠 사람은 기다리지 않는다", () => {
    expect(shouldPlayStamp({ ...plain, reducedMotion: true })).toBe(false);
  });

  it("기다리는 시간은 움직임(0.38초)보다 길고 1초보다 짧다", () => {
    expect(STAMP_NAV_DELAY_MS).toBeGreaterThan(380);
    expect(STAMP_NAV_DELAY_MS).toBeLessThan(1000);
  });
});
