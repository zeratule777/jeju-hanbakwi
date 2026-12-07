import { describe, expect, it } from "vitest";
import { SYMBOLS } from "./jejuMap";
import { ZONES } from "./jejuZones";
import { MAP_STAMP_RING, mapStampFor, stampFits } from "./mapStamp";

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
