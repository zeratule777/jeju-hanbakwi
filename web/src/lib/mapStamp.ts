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

// ---------- 도장 다음에 떨어지는 명소 핀 ----------
// 도장이 '쾅' 찍힌 뒤(0.38초) 고른 권역의 핀이 위에서 하나씩 톡 떨어져 꽂힙니다.
/** 도장 움직임 길이(globals.css 의 stamp-thunk 0.38s) — 핀은 이 뒤에 떨어지기 시작 */
export const PIN_DROP_START_MS = 380;
/** 핀 사이 간격 */
export const PIN_DROP_GAP_MS = 90;
/** 마지막 핀이 늦어도 이때는 떨어지기 시작하게(권역에 핀이 많아도 기다리지 않게) */
export const PIN_DROP_MAX_DELAY_MS = 1100;

/** i 번째 핀(0부터)이 떨어지기 시작하는 때(밀리초) */
export function pinDropDelayMs(i: number): number {
  return Math.min(PIN_DROP_START_MS + i * PIN_DROP_GAP_MS, PIN_DROP_MAX_DELAY_MS);
}

// ---------- 압정 모양 핀 ----------
// 명소 자리(바늘 끝)에서 오른쪽 위로 비스듬히 꽂힌 압정. 머리는 권역 색, 바늘은 회색, 끝에 옅은 그림자.
// 머리 크기는 예전 동그라미 핀(반지름 4.5)과 비슷하게 두어 지도가 복잡해지지 않게 합니다. 값은 그림 좌표(바늘 끝 기준).
export const PUSHPIN = { head: [5, -13] as const, headR: 5, shadow: { rx: 4, ry: 1.5 } } as const;
