import { describe, expect, it } from "vitest";
import { INTRO_FLIP_MS, INTRO_SEEN_KEY, INTRO_SKIP_SCRIPT, introDoneMs, shouldPlayIntro, stampDelayMs } from "./passportIntro";

describe("여권 표지 넘기기", () => {
  it("처음 온 사람에게만, 동작 줄이기면 안 함", () => {
    expect(shouldPlayIntro({ seen: false, reducedMotion: false })).toBe(true);
    expect(shouldPlayIntro({ seen: true, reducedMotion: false })).toBe(false);
    expect(shouldPlayIntro({ seen: false, reducedMotion: true })).toBe(false);
  });

  it("도장은 표지가 거의 넘어간 뒤 0.15초 간격으로 차례로", () => {
    expect(stampDelayMs(0)).toBeGreaterThan(INTRO_FLIP_MS * 0.8);
    expect(stampDelayMs(1) - stampDelayMs(0)).toBe(150);
    expect(stampDelayMs(3)).toBeGreaterThan(stampDelayMs(2));
  });

  it("표지는 마지막 도장이 찍힌 뒤에 치움", () => {
    expect(introDoneMs(4)).toBeGreaterThan(stampDelayMs(3) + 380);
  });

  it("먼저 숨기는 글은 같은 이름 · 동작 줄이기를 보고, 오류가 나도 페이지를 멈추지 않음", () => {
    expect(INTRO_SKIP_SCRIPT).toContain(INTRO_SEEN_KEY);
    expect(INTRO_SKIP_SCRIPT).toContain("prefers-reduced-motion: reduce");
    expect(INTRO_SKIP_SCRIPT.startsWith("try{")).toBe(true);
    // 새로 열 때마다 보이도록, 탭을 닫으면 지워지는 저장소만 봅니다.
    expect(INTRO_SKIP_SCRIPT).toContain("sessionStorage");
    expect(INTRO_SKIP_SCRIPT).not.toContain("localStorage");
  });
});
