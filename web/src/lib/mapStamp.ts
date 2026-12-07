// 네 권역 지도에서 고른 권역에 찍히는 '입국 도장'. 권역 상징물을 두 겹 고리로 둘러쌉니다.
// 상징물 둘레는 핀이 들어오지 않게 비워 둔 자리라(jejuMap 의 SYMBOL_HALF), 도장이 핀 · 이름표를 가리지 않습니다.
import { MAP_VIEW, PILLS, SYMBOLS, SYMBOL_HALF } from "./jejuMap";
import type { ZoneId } from "./jejuZones";

// 바깥 실선 · 안쪽 점선 고리의 반지름(그림 좌표). 구역 머리 도장과 같은 두 겹 모양입니다.
export const MAP_STAMP_RING = { outer: 27, inner: 22 } as const;

// 손으로 찍은 듯 권역마다 조금씩 다른 기울기(도).
const TILT: Record<ZoneId, number> = { jeju: -8, east: 6, seogwipo: -5, west: 9 };

export function mapStampFor(id: ZoneId): { center: [number, number]; tilt: number } {
  return { center: SYMBOLS[id], tilt: TILT[id] };
}

// 테스트용: 도장 고리가 그림 안에 들고, 바다 쪽 이름표 가운데와 넉넉히 떨어져 있는지.
export function stampFits(id: ZoneId): boolean {
  const [x, y] = SYMBOLS[id];
  const r = MAP_STAMP_RING.outer;
  const inView = x - r >= MAP_VIEW.x && x + r <= MAP_VIEW.x + MAP_VIEW.width && y - r >= MAP_VIEW.y && y + r <= MAP_VIEW.y + MAP_VIEW.height;
  const awayFromPills = Object.values(PILLS).every(([px, py]) => Math.hypot(px - x, py - y) > r + 14);
  return inView && awayFromPills && r >= Math.max(...SYMBOL_HALF);
}
