// 낮 · 밤 머리 띠를 '하늘'로: 두 하늘 층을 겹쳐 두고 투명도만 바꿔 천천히 넘어갑니다.
// (그러데이션은 CSS 로 부드럽게 바뀌지 않아서, 층 두 개를 엇갈려 보였다 감추는 방식을 씁니다)
import type { DayPeriod } from "./foreignerIdeas";

// 하늘이 바뀌는 시간. globals.css 의 .sky-fade 와 같은 값입니다.
export const SKY_FADE_MS = 1200;

// 밤하늘 별 자리(띠 안의 % 위치 · 점 크기 px). 글자 위에 찍혀 점처럼 읽히지 않게 띠 위 · 아래 여백에만 두고,
// 오른쪽 해 · 달 자리(84% 넘는 곳)도 비워 둡니다.
export const SKY_STARS: { x: number; y: number; size: number }[] = [
  { x: 6, y: 7, size: 2 },
  { x: 17, y: 90, size: 3 },
  { x: 30, y: 6, size: 2 },
  { x: 42, y: 91, size: 2 },
  { x: 53, y: 8, size: 3 },
  { x: 64, y: 90, size: 2 },
  { x: 72, y: 6, size: 2 },
  { x: 80, y: 89, size: 3 },
];

// 지금 시간대에서 낮 하늘 · 밤 하늘 층이 얼마나 보일지(0 ~ 1).
export function skyOpacity(period: DayPeriod): { day: number; night: number } {
  return period === "night" ? { day: 0, night: 1 } : { day: 1, night: 0 };
}
