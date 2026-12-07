import { describe, expect, it } from "vitest";
import { SYMBOLS } from "./jejuMap";
import { ZONES } from "./jejuZones";
import { MAP_STAMP_RING, PIN_DROP_MAX_DELAY_MS, PIN_DROP_START_MS, mapStampFor, pinDropDelayMs, stampFits } from "./mapStamp";

describe("지도 위 도장", () => {
  it("고른 권역의 상징물 자리에, 권역마다 다른 기울기로 찍힌다", () => {
    const tilts = ZONES.map((zone) => mapStampFor(zone.id).tilt);
    for (const zone of ZONES) expect(mapStampFor(zone.id).center).toEqual(SYMBOLS[zone.id]);
    expect(new Set(tilts).size).toBe(ZONES.length);
  });

  it("고리가 그림 안에 들고 이름표와 겹치지 않으며 상징물을 둘러쌀 만큼 크다", () => {
    for (const zone of ZONES) expect(stampFits(zone.id)).toBe(true);
  });

  it("두 겹: 안쪽 고리가 바깥보다 작다", () => {
    expect(MAP_STAMP_RING.inner).toBeLessThan(MAP_STAMP_RING.outer);
  });
});

describe("도장 다음에 떨어지는 핀", () => {
  it("첫 핀은 도장이 다 찍힌 뒤에 떨어진다", () => {
    expect(pinDropDelayMs(0)).toBe(PIN_DROP_START_MS);
  });

  it("핀마다 조금씩 늦게 — 차례로 떨어진다", () => {
    for (let i = 0; i < 5; i++) expect(pinDropDelayMs(i + 1)).toBeGreaterThan(pinDropDelayMs(i));
  });

  it("핀이 많아도 1.1초를 넘겨 기다리지 않는다", () => {
    expect(pinDropDelayMs(100)).toBe(PIN_DROP_MAX_DELAY_MS);
  });
});
