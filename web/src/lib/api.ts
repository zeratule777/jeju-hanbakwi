// 서버(api/) 부르기. 화면과 훅은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 서버 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 기본 주소).
import type { ForeignerSpotDto } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/** 서버가 꺼져 있으면 오래 기다리지 않도록 몇 초 뒤 포기합니다. */
const TIMEOUT_MS = 5000;

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`서버 응답 ${response.status}`);
  return (await response.json()) as T;
}

/** GET /foreigner-spots — 외국인 여행자용 명소 전부 (20곳뿐이라 거르기는 화면 쪽에서). */
export async function fetchForeignerSpots(): Promise<ForeignerSpotDto[]> {
  const body = await getJson<{ items: ForeignerSpotDto[]; total: number }>("/foreigner-spots");
  return body.items;
}
