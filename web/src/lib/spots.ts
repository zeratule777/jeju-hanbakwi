// 탐색 화면의 계산(거르기 · 쪽 번호)과, 서버가 꺼졌을 때 대신 보여 줄 내장 샘플 12건.
// 관광지는 서버(/spots)에서 받아 오고(hooks/useSpots), 서버에 닿지 못할 때만 sample-spots.json 을 씁니다.
import sampleSpots from "./sample-spots.json";
import type { Spot } from "./types";

export const SPOTS: Spot[] = sampleSpots;

// 테마 칩에 보여 줄 목록 (서버의 constants.py THEMES 와 같습니다)
export const THEMES = ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"];

/** 서버에 한 번에 달라고 하는 관광지 수 (서버가 허락하는 최대) */
export const SPOT_PAGE_SIZE = 50;

/** 전체 수(total)를 size 씩 나눠 받을 때의 쪽 번호들. 0곳이어도 첫 쪽(1)은 있습니다. 예: 68곳, 50씩 → [1, 2] */
export function pageNumbers(total: number, size: number): number[] {
  const count = Math.max(1, Math.ceil(total / size));
  return Array.from({ length: count }, (_, i) => i + 1);
}

/**
 * 검색어(q)가 이름·한 줄 소개에 들어 있고, 테마(theme)가 태그에 있는 관광지만 골라 돌려줍니다. 비어 있는 조건은 무시합니다.
 * spots 를 주지 않으면 내장 샘플에서 찾습니다.
 */
export function findSpots({ q = "", theme = "" }: { q?: string; theme?: string } = {}, spots: Spot[] = SPOTS): Spot[] {
  const word = q.trim().toLowerCase();
  return spots.filter((spot) => {
    if (word && !`${spot.title} ${spot.one_liner}`.toLowerCase().includes(word)) return false;
    if (theme && !spot.theme_tags.includes(theme)) return false;
    return true;
  });
}

/** 주소의 id(글자)로 관광지 하나를 찾습니다. 없거나 숫자가 아니면 undefined. */
export function getSpot(id: string): Spot | undefined {
  return SPOTS.find((spot) => String(spot.id) === id);
}
