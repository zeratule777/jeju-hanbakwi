// 탐색 화면의 계산(샘플 거르기)과, 서버가 꺼졌을 때 대신 보여 줄 내장 샘플 12건.
// 관광지는 서버(/spots)에서 받아 오고(hooks/useSpots), 서버에 닿지 못할 때만 sample-spots.json 을 씁니다.
import sampleSpots from "./sample-spots.json";
import type { Spot } from "./types";

export const SPOTS: Spot[] = sampleSpots;

// 테마 칩에 보여 줄 목록 (서버의 constants.py THEMES 와 같습니다)
export const THEMES = ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"];

/** 탐색 화면이 한 번에 받는 관광지 수. 더 있으면 '더 보기'로 다음 묶음을 받습니다(커서 방식). */
export const SPOT_PAGE_SIZE = 20;

/**
 * 검색어(q)가 이름·한 줄 소개에 들어 있고, 테마(theme)가 태그에 있는 관광지만 골라 돌려줍니다. 비어 있는 조건은 무시합니다.
 * 서버가 꺼졌을 때 내장 샘플을 거르는 데 씁니다(서버가 켜져 있으면 서버가 거름). spots 를 주지 않으면 내장 샘플에서 찾습니다.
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
