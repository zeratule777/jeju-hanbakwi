import { describe, expect, it } from "vitest";
import { WAVE_DURATIONS, WAVE_HEIGHT, WAVE_LENGTH, WAVE_WIDTH, wavePath } from "./waveDivider";

describe("물결 경계선", () => {
  it("한 폭이 물결 마디로 나누어떨어진다(이음매가 안 보이게)", () => {
    expect(WAVE_WIDTH % WAVE_LENGTH).toBe(0);
  });

  it("경로는 가운데에서 시작해 두 폭 끝에서 가운데로 끝난다", () => {
    const path = wavePath(4);
    expect(path.startsWith(`M0 ${WAVE_HEIGHT / 2}`)).toBe(true);
    expect(path.endsWith(`${WAVE_WIDTH * 2} ${WAVE_HEIGHT / 2}`)).toBe(true);
  });

  it("마디마다 위 · 아래 두 번 휜다", () => {
    const curves = wavePath(4).match(/Q/g) ?? [];
    expect(curves).toHaveLength(((WAVE_WIDTH * 2) / WAVE_LENGTH) * 2);
  });

  it("출렁임이 선 높이 밖으로 나가지 않는다", () => {
    const ys = [...wavePath(6).matchAll(/Q\S+ (\S+) \S+ (\S+)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys)).toBeLessThanOrEqual(WAVE_HEIGHT);
  });

  it("천천히 흐른다(10초 이상) — 뒤 줄이 더 느리다", () => {
    expect(WAVE_DURATIONS.front).toBeGreaterThanOrEqual(10);
    expect(WAVE_DURATIONS.back).toBeGreaterThan(WAVE_DURATIONS.front);
  });
});
