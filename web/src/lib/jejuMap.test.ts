// 네 권역 그림의 모양이 데이터와 맞는지 확인합니다: 명소 핀이 제 권역에 있고, 상징물이 핀을 가리지 않는지.
import { describe, expect, it } from "vitest";
import { FOREIGNER_SPOTS } from "./foreignerSpots";
import { HALLASAN, MAP_VIEW, PILLS, SYMBOLS, SYMBOL_HALF, coastPath, pillCenter, pillWidth, project, zoneAtPoint } from "./jejuMap";
import { ZONES } from "./jejuZones";

const pins = FOREIGNER_SPOTS.map((spot) => ({ spot, at: project(spot.lat, spot.lng) }));

describe("네 권역 그림", () => {
  it("위경도 → 그림 좌표: 성산일출봉은 동쪽 끝, 용두암은 북쪽 가운데", () => {
    expect(project(33.4581, 126.9426)).toEqual([561, 118]);
    expect(project(33.5162, 126.512)).toEqual([267, 71]);
  });

  it("명소 20곳의 핀이 모두 자기 권역 안에 찍힌다 (한라산은 경계가 모이는 꼭대기라 뺌)", () => {
    for (const { spot, at } of pins) {
      if (spot.id === "hallasan") continue;
      expect(zoneAtPoint(at), spot.ko).toBe(spot.zone);
    }
  });

  it("상징물은 자기 권역 안에 있고, 핀 · 한라산 꼭대기와 6 이상 떨어져 가리지 않는다", () => {
    const [hw, hh] = SYMBOL_HALF;
    for (const zone of ZONES) {
      const [x, y] = SYMBOLS[zone.id];
      for (const corner of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y + hh], [x + hw, y + hh]] as [number, number][]) {
        expect(zoneAtPoint(corner), `${zone.id} 상징물 모서리`).toBe(zone.id);
      }
      for (const [px, py] of [...pins.map((p) => p.at), HALLASAN]) {
        const clear = Math.abs(px - x) >= hw + 6 || Math.abs(py - y) >= hh + 6;
        expect(clear, `${zone.id} 상징물 ↔ (${px}, ${py})`).toBe(true);
      }
    }
  });

  it("이름표는 글자가 길어도 그림 안에 들어온다", () => {
    expect(pillWidth("西歸浦市")).toBeGreaterThan(pillWidth("East"));
    for (const label of ["West", "西部", "Seogwipo", "서귀포시"]) {
      const width = pillWidth(label);
      const [cx] = pillCenter(PILLS.west, width);
      expect(cx - width / 2).toBeGreaterThanOrEqual(MAP_VIEW.x);
      expect(cx + width / 2).toBeLessThanOrEqual(MAP_VIEW.x + MAP_VIEW.width);
    }
  });

  it("해안선 path 는 닫힌 곡선이다", () => {
    expect(coastPath()).toMatch(/^M273,72 C.*Z$/);
  });
});
