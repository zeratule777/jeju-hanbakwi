// '네 권역 그림'의 모양(해안선 · 권역 경계 · 상징물 · 이름표 자리)과 위경도 → 그림 좌표 계산.
// 예전 그림은 타원을 넷으로 자른 것이라 제주처럼 보이지 않았습니다. 실제 해안선을 매끄럽게 줄인 곡선을 쓰고,
// 명소 핀을 실제 위치에 찍어 "어디쯤인지"를 바로 보이게 합니다.
// 앱도 같은 그림을 그려야 해서, 이 숫자들은 appData.ts 가 foreigner.json 으로 내보내고 앱은 그 값을 읽습니다(숫자를 두 번 적지 않게).
import type { ZoneId } from "./jejuZones";

export type Point = [number, number];

/** 그림 좌표계: x -40~640, y 0~340 (가로:세로 = 2:1). 이름표가 바다 쪽 왼쪽 끝까지 오도록 x 가 -40 에서 시작합니다. */
export const MAP_VIEW = { x: -40, y: 0, width: 680, height: 340 } as const;

/** 위경도를 그림 좌표로. 제주처럼 좁은 곳은 평면으로 펴도 모양이 거의 그대로라 단순 비례로 충분합니다. */
const PROJECTION = { lng0: 126.12, kx: 682, lat0: 33.585, ky: 810, y0: 15 } as const;

export function project(lat: number, lng: number): Point {
  return [Math.round((lng - PROJECTION.lng0) * PROJECTION.kx), Math.round((PROJECTION.lat0 - lat) * PROJECTION.ky + PROJECTION.y0)];
}

/** 해안선: 제주시에서 시작해 시계 방향으로 도는 3차 곡선 24개. 각 줄은 [조절점1 x, y, 조절점2 x, y, 끝점 x, y]. */
export const COAST = {
  start: [273, 72] as Point,
  curves: [
    [290, 68, 313, 62, 330, 58], [347, 54, 357, 51, 375, 47], [393, 43, 417, 34, 436, 35], [455, 36, 475, 44, 490, 50],
    [505, 56, 514, 57, 525, 68], [536, 79, 558, 99, 559, 116], [560, 133, 541, 152, 530, 170], [519, 188, 511, 206, 491, 222],
    [471, 238, 432, 256, 409, 266], [386, 276, 368, 277, 350, 282], [332, 287, 317, 292, 300, 294], [283, 296, 267, 293, 250, 292],
    [233, 291, 216, 289, 198, 290], [180, 291, 159, 293, 143, 299], [127, 305, 116, 327, 102, 327], [88, 327, 71, 311, 60, 300],
    [49, 289, 40, 272, 34, 262], [28, 252, 24, 248, 27, 238], [30, 228, 41, 212, 50, 200], [59, 188, 69, 180, 82, 165],
    [95, 150, 114, 124, 130, 112], [146, 100, 164, 100, 180, 95], [196, 90, 210, 88, 225, 84], [240, 80, 256, 76, 273, 72],
  ] as number[][],
};

/** SVG path 의 d 값 */
export function coastPath(): string {
  return `M${COAST.start.join(",")} ` + COAST.curves.map((c) => `C${c[0]},${c[1]} ${c[2]},${c[3]} ${c[4]},${c[5]}`).join(" ") + "Z";
}

/** 우도(섬 동쪽 끝 작은 섬) */
export const UDO = { x: 569, y: 79, rx: 9, ry: 6 } as const;

/** 한라산 꼭대기. 네 권역 경계가 여기서 뻗어 나갑니다. */
export const HALLASAN: Point = [279, 196];

/** 경계선이 향하는 그림 밖 먼 점. 명소 20곳이 모두 자기 권역 안에 들도록 방향을 잡았습니다(jejuMap.test.ts 가 확인). */
const FAR = { nw: [-99, -76] as Point, ne: [371, -156] as Point, se: [581, 404] as Point, sw: [21, 464] as Point };
export const BOUNDARY_ENDS: Point[] = [FAR.nw, FAR.ne, FAR.se, FAR.sw];

/** 권역 조각(해안선으로 잘라 씁니다) */
export const SECTORS: Record<ZoneId, Point[]> = {
  jeju: [HALLASAN, FAR.nw, FAR.ne],
  east: [HALLASAN, FAR.ne, [700, -156], [700, 404], FAR.se],
  seogwipo: [HALLASAN, FAR.se, [581, 520], [21, 520], FAR.sw],
  west: [HALLASAN, FAR.sw, [-100, 464], [-100, -76], FAR.nw],
};

/** 상징물 자리: 권역의 땅(바다 뺀 곳) 무게중심에서 가장 가까우면서 명소 핀을 가리지 않는 곳. */
export const SYMBOLS: Record<ZoneId, Point> = { jeju: [248, 120], east: [416, 148], seogwipo: [288, 258], west: [142, 218] };
export const SYMBOL_SCALE = 1.2;
/** 상징물(1.2배)이 차지하는 대략의 반폭 · 반높이. 핀과 겹치는지 검사할 때 씁니다. */
export const SYMBOL_HALF: Point = [24, 20];

/** 바다 쪽 이름표(권역 이름 + 곳 수)의 가운데. 글자가 길어도 그림 밖으로 나가지 않게 pillCenter 가 안쪽으로 밀어 줍니다. */
export const PILLS: Record<ZoneId, Point> = { jeju: [275, 22], east: [525, 24], seogwipo: [330, 322], west: [10, 130] };

/** 이름표 가운데 x 를 그림 양 끝에서 8 만큼 안쪽으로 맞춥니다(서부 이름표가 'Seogwipo'처럼 길어져도 잘리지 않게). */
export function pillCenter(at: Point, width: number): Point {
  const min = MAP_VIEW.x + 8 + width / 2;
  const max = MAP_VIEW.x + MAP_VIEW.width - 8 - width / 2;
  return [Math.min(Math.max(at[0], min), max), at[1]];
}

/** 경계선 방향(한라산 기준 각도). 북서 → 북동 → 남동 → 남서 순으로 커집니다(화면 좌표라 y 가 아래로 증가). */
function angle(p: Point): number {
  return Math.atan2(p[1] - HALLASAN[1], p[0] - HALLASAN[0]);
}

/** 그림 좌표의 한 점이 어느 권역인지. 앱은 누른 곳을 이걸로 가려내고, 웹은 테스트에서 핀이 제 권역에 있는지 확인합니다. */
export function zoneAtPoint(p: Point): ZoneId {
  const a = angle(p);
  if (a >= angle(FAR.nw) && a < angle(FAR.ne)) return "jeju";
  if (a >= angle(FAR.ne) && a < angle(FAR.se)) return "east";
  if (a >= angle(FAR.se) && a < angle(FAR.sw)) return "seogwipo";
  return "west";
}

/** 이름표 너비 추정. SVG 글자는 미리 잴 수 없어 한자 · 한글은 넓게, 영문은 좁게 셉니다. */
export function pillWidth(label: string): number {
  const text = [...label].reduce((sum, ch) => sum + (/[　-鿿가-힯]/.test(ch) ? 13.5 : 7.8), 0);
  return Math.round(text + 48); // 왼쪽 여백 14 + 글자 뒤 8 + 곳 수 동그라미 20 + 오른쪽 6
}

/** 앱에 보낼 모양 데이터(appData.ts) */
export function mapForApp() {
  return {
    view: MAP_VIEW,
    projection: PROJECTION,
    coast: COAST,
    udo: UDO,
    hallasan: HALLASAN,
    boundaryEnds: BOUNDARY_ENDS,
    symbols: SYMBOLS,
    symbolScale: SYMBOL_SCALE,
    pills: PILLS,
  };
}
