// 여행자 화면 섹션 사이의 물결 경계선 계산. 화면(WaveDivider)에서 빼 두어 화면 없이 시험합니다.
// 물결을 한 화면 폭(WAVE_WIDTH)의 두 배로 그려 두고 왼쪽으로 한 폭만큼 흘린 뒤 처음으로 되돌리면,
// 두 번째 절반이 첫 절반과 똑같은 모양이라 이음매 없이 계속 흐르는 것처럼 보입니다.

/** SVG 한 폭(사용자 단위). 물결 한 마디(WAVE_LENGTH)로 나누어떨어져야 이음매가 안 보입니다. */
export const WAVE_WIDTH = 480;
/** 물결 한 마디 길이 */
export const WAVE_LENGTH = 60;
/** 선 높이(SVG viewBox 높이) */
export const WAVE_HEIGHT = 16;
/** 한 폭을 흘러가는 데 걸리는 시간(초). 느릴수록 글 읽기를 덜 방해합니다. 앞 줄 · 뒤 줄 */
export const WAVE_DURATIONS = { front: 14, back: 22 } as const;

/**
 * 가운데 높이(WAVE_HEIGHT / 2)를 기준으로 위아래 amplitude 만큼 출렁이는 물결 경로.
 * 0 부터 WAVE_WIDTH * 2 까지 이어지며, 마디마다 위로 한 번 · 아래로 한 번 휩니다.
 */
export function wavePath(amplitude: number): string {
  const mid = WAVE_HEIGHT / 2;
  const half = WAVE_LENGTH / 2;
  const parts = [`M0 ${mid}`];
  for (let x = 0; x < WAVE_WIDTH * 2; x += WAVE_LENGTH) {
    parts.push(`Q${x + half / 2} ${mid - amplitude} ${x + half} ${mid}`);
    parts.push(`Q${x + half + half / 2} ${mid + amplitude} ${x + WAVE_LENGTH} ${mid}`);
  }
  return parts.join(" ");
}
