// 홈 언어 도장을 눌렀을 때 '쾅' 찍히는 것을 보여 준 뒤 넘어갈지 정하는 순수 함수.
// 새 탭 · 새 창으로 열기(Ctrl · Cmd · Shift · 가운데 단추)나 "동작 줄이기"를 켠 사람은 기다리지 않고 바로 넘깁니다.

/** 찍히는 움직임(0.38초, globals.css 의 stamp-thunk) + 찍힌 도장을 잠깐 보여 주는 시간 */
export const STAMP_NAV_DELAY_MS = 520;

export type ClickInfo = {
  button: number;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  reducedMotion: boolean;
};

export function shouldPlayStamp(click: ClickInfo): boolean {
  if (click.button !== 0) return false;
  if (click.ctrlKey || click.metaKey || click.shiftKey || click.altKey) return false;
  return !click.reducedMotion;
}
