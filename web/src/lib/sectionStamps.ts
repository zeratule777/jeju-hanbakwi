// 여행자 화면 구역 머리의 '입국 도장' 모양: 구역마다 잉크 색과 기울기를 다르게 둡니다(손으로 찍은 느낌).
// 색 값은 globals.css 의 --stamp-* 한 곳에 있고, 여기서는 어느 이름을 쓸지만 고릅니다. 앱은 theme.dart 의 StampInks.

export type StampInk = "red" | "blue" | "green" | "violet" | "brown";
export type Stamp = { ink: StampInk; tilt: number };

// 구역 id(PageSection 의 id) → 도장. 이웃한 구역은 다른 잉크가 되게 순서를 정했습니다.
export const SECTION_STAMPS: Record<string, Stamp> = {
  popular: { ink: "red", tilt: -9 },
  demo: { ink: "blue", tilt: 6 },
  time: { ink: "green", tilt: -4 },
  zones: { ink: "violet", tilt: 8 },
  foods: { ink: "brown", tilt: -12 },
};

const FALLBACK: Stamp = { ink: "blue", tilt: -6 };

/** 구역 id 의 도장. 표에 없는 구역(새로 더한 구역)은 기본 도장. */
export function stampFor(sectionId: string): Stamp {
  return SECTION_STAMPS[sectionId] ?? FALLBACK;
}

/** 도장에 줄 CSS 변수(--ink · --tilt) */
export function stampStyle(stamp: Stamp): Record<"--ink" | "--tilt", string> {
  return { "--ink": `var(--stamp-${stamp.ink})`, "--tilt": `${stamp.tilt}deg` };
}
