// 명소 타일을 엽서처럼 뒤집는 효과의 계산. 화면(SpotTile)에서 빼 두어 화면 없이 시험합니다.
// 뒷면에는 한 줄 소개 · 우표(권역 색) · 소인(명소 로마자 이름)이 있습니다.

/** 뒤집는 데 걸리는 시간(globals.css 의 .postcard-card 와 같은 값) */
export const POSTCARD_FLIP_MS = 700;

/** 소인 글씨: 로마자 이름의 첫 낱말을 대문자로. 원 안에 들어가도록 10자에서 자릅니다. */
export function postmarkText(roman: string): string {
  const first = roman.trim().split(/\s+/)[0] ?? "";
  return first.toUpperCase().slice(0, 10);
}

/**
 * 소인 기울기(-12 ~ 12도). 엽서마다 다르게 찍힌 것처럼 보이되,
 * 새로 그려도 같은 각도가 나오도록 slug 로 정합니다(무작위면 서버 화면과 브라우저 화면이 어긋남).
 */
export function postmarkTilt(slug: string): number {
  let sum = 0;
  for (const ch of slug) sum = (sum * 31 + ch.charCodeAt(0)) % 997;
  return (sum % 25) - 12;
}
