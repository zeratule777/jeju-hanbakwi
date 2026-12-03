// 서버(api/) 부르기. 화면과 훅은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 서버 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 기본 주소).
import { pageNumbers, SPOT_PAGE_SIZE } from "./spots";
import type { ForeignerSpotDto, Spot } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/** 서버가 꺼져 있으면 오래 기다리지 않도록 몇 초 뒤 포기합니다. */
const TIMEOUT_MS = 5000;

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`서버 응답 ${response.status}`);
  return (await response.json()) as T;
}

type SpotPage = { items: Spot[]; total: number; page: number; size: number };

/**
 * GET /spots — 관광지 전부. 서버는 한 번에 50곳까지만 주므로 첫 쪽으로 전체 수를 알아낸 뒤 나머지 쪽을 함께 받습니다.
 * (68곳뿐이라 검색어 · 테마 거르기는 화면 쪽에서 합니다. 이 서버는 q · theme 을 받지 않습니다)
 */
export async function fetchAllSpots(): Promise<Spot[]> {
  const first = await getJson<SpotPage>(`/spots?page=1&size=${SPOT_PAGE_SIZE}`);
  const rest = await Promise.all(
    pageNumbers(first.total, SPOT_PAGE_SIZE).slice(1).map((page) => getJson<SpotPage>(`/spots?page=${page}&size=${SPOT_PAGE_SIZE}`)),
  );
  return [first, ...rest].flatMap((body) => body.items);
}

/** GET /spots/{id} — 관광지 하나. 없는 번호면 null (서버 404). */
export async function fetchSpot(id: string): Promise<Spot | null> {
  const response = await fetch(`${API_BASE}/spots/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (response.status === 404 || response.status === 422) return null; // 422: 숫자가 아닌 번호
  if (!response.ok) throw new Error(`서버 응답 ${response.status}`);
  return (await response.json()) as Spot;
}

/** GET /foreigner-spots — 외국인 여행자용 명소 전부 (20곳뿐이라 거르기는 화면 쪽에서). */
export async function fetchForeignerSpots(): Promise<ForeignerSpotDto[]> {
  const body = await getJson<{ items: ForeignerSpotDto[]; total: number }>("/foreigner-spots");
  return body.items;
}
