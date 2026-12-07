// 홈 여권: 사이트를 새로 열 때마다(새 탭 · 새 창) 입국 도장 면을 덮은 표지가 책장처럼 넘어가고, 언어 도장이 차례로 찍힙니다.
// 같은 탭에서 다른 화면에 갔다가 홈으로 돌아오면 · 기기에서 '동작 줄이기'를 켠 사람은 처음부터 열린 모습입니다.
// (처음엔 브라우저에 한 번만 보이게 했더니, 다시 온 사람은 효과를 다시 볼 수 없어 탭마다로 바꿨습니다.)

// 이 탭에서 이미 봤는지 남기는 이름(값은 "1"). 탭을 닫으면 지워지는 sessionStorage 에 둡니다.
export const INTRO_SEEN_KEY = "jeju:passport-opened";

// 화면이 뜬 뒤 표지가 넘어가기 시작할 때까지 · 넘어가는 시간 (globals.css 의 .passport-intro 와 같은 값)
export const INTRO_WAIT_MS = 400;
export const INTRO_FLIP_MS = 1100;

// 도장 하나가 찍히는 시간(stamp-thunk)과 도장 사이 간격
const STAMP_MS = 380;
const STAMP_GAP_MS = 150;

// i 번째 도장이 찍히기 시작하는 때: 표지가 거의 다 넘어간 뒤부터 하나씩.
export function stampDelayMs(i: number): number {
  return INTRO_FLIP_MS - 50 + STAMP_GAP_MS * i;
}

// 표지를 치워도 되는 때(표지가 넘어가기 시작한 뒤부터 잰 시간): 마지막 도장까지 찍힌 뒤.
export function introDoneMs(stampCount: number): number {
  return stampDelayMs(stampCount - 1) + STAMP_MS + 100;
}

export function shouldPlayIntro({ seen, reducedMotion }: { seen: boolean; reducedMotion: boolean }): boolean {
  return !seen && !reducedMotion;
}

// 페이지를 그리기 전에(React 가 붙기 전) 실행되는 짧은 글: 이 탭에서 본 적이 있거나 동작 줄이기면 표지를 바로 숨겨
// 홈으로 돌아온 사람에게 닫힌 표지가 잠깐 보였다 사라지는 일이 없게 합니다. 바로 앞 형제 요소가 표지입니다.
export const INTRO_SKIP_SCRIPT = `try{var c=document.currentScript.previousElementSibling;if(c&&(sessionStorage.getItem("${INTRO_SEEN_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches))c.setAttribute("data-skip","")}catch(e){}`;
