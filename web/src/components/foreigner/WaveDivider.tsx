// 여행자 화면 섹션 사이의 물결 경계선. 꾸밈이라 화면 읽기 프로그램에는 숨깁니다.
// 앞 줄(진하게) · 뒤 줄(옅게)이 서로 다른 빠르기로 왼쪽으로 흘러 잔물결처럼 보입니다.
// 색은 그 언어 화면의 강조색(primary)을 따르고, 움직임은 globals.css 의 .wave-drift, 경로는 lib/waveDivider.ts.
import { WAVE_DURATIONS, WAVE_HEIGHT, WAVE_WIDTH, wavePath } from "@/lib/waveDivider";

export function WaveDivider() {
  return (
    // 섹션 사이 간격(space-y-12 = 위 섹션 아래 48px)의 가운데쯤 오도록 위로 당기고, 아래는 24px 만 띄웁니다
    // (space-y 가 이 줄에 주는 아래 여백 48px 을 mb-6 이 바꿔 씁니다).
    <div className="wave-divider -mt-6 mb-6" aria-hidden="true">
      <svg viewBox={`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`} preserveAspectRatio="none" className="block h-4 w-full overflow-hidden text-primary">
        <path
          className="wave-drift"
          style={{ animationDuration: `${WAVE_DURATIONS.back}s` }}
          d={wavePath(3)}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="wave-drift"
          style={{ animationDuration: `${WAVE_DURATIONS.front}s` }}
          d={wavePath(5)}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
