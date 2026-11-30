import { describe, expect, it } from "vitest";
import { ZONES, findZone, toggleZone } from "./jejuZones";

describe("findZone", () => {
  it("id 로 권역을 찾는다", () => {
    expect(findZone(ZONES, "east")?.name).toBe("동부");
  });

  it("고른 것이 없으면 null", () => {
    expect(findZone(ZONES, null)).toBeNull();
  });

  it("목록에 없으면 null", () => {
    expect(findZone([], "jeju")).toBeNull();
  });
});

describe("toggleZone", () => {
  it("다른 구역을 누르면 그 구역을 고른다", () => {
    expect(toggleZone(null, "west")).toBe("west");
    expect(toggleZone("west", "jeju")).toBe("jeju");
  });

  it("같은 구역을 다시 누르면 선택을 푼다", () => {
    expect(toggleZone("west", "west")).toBeNull();
  });
});

describe("ZONES 데이터", () => {
  it("네 권역이 모두 있고 id 가 겹치지 않는다", () => {
    const ids = ZONES.map((zone) => zone.id);
    expect(new Set(ids)).toEqual(new Set(["jeju", "seogwipo", "east", "west"]));
    expect(ids).toHaveLength(4);
  });

  it("권역마다 명소가 세 곳 이상이고, 이름·설명·지도 검색어가 차 있다", () => {
    for (const zone of ZONES) {
      expect(zone.spots.length).toBeGreaterThanOrEqual(3);
      for (const spot of zone.spots) {
        expect(spot.ko && spot.en && spot.tip && spot.mapQuery.trim()).toBeTruthy();
      }
    }
  });

  it("한 명소가 두 권역에 겹치지 않는다", () => {
    const names = ZONES.flatMap((zone) => zone.spots.map((spot) => spot.ko));
    expect(new Set(names).size).toBe(names.length);
  });
});
