// 네 권역 그림에 놓는 권역별 상징물. 이름표를 읽지 않아도 "아, 일출봉 있는 쪽" 하고 알아보게 합니다.
//   제주시 돌하르방 · 동부 성산일출봉(해돋이) · 서귀포 폭포(천지연 · 정방) · 서부 산방산(유채꽃)
// 가운데가 (0, 0)인 약 36×30 크기로 그리고, ZoneMap 이 자리로 옮겨 1.2배로 키웁니다.
// 앱 zone_symbols.dart 가 같은 모양을 Canvas 로 그립니다. 모양을 바꾸면 둘 다 고쳐 주세요.
import type { ZoneId } from "@/lib/jejuZones";

// 해(동부) 아래 바다 물결: 같은 크기의 작은 반원 다섯 개
const WAVE = "M-19,14 Q-15,11 -11,14 Q-7,17 -3,14 Q1,11 5,14 Q9,17 13,14 Q17,11 21,14";

export function ZoneSymbol({ id }: { id: ZoneId }) {
  switch (id) {
    case "jeju":
      return (
        <g>
          <ellipse cx="0" cy="-11" rx="10" ry="6.5" fill="var(--map-stone-mid)" stroke="var(--map-stone-dark)" />
          <rect x="-8" y="-8" width="16" height="23" rx="7" fill="var(--map-stone)" stroke="var(--map-stone-dark)" />
          <circle cx="-3.5" cy="-2" r="2" fill="var(--map-eye)" />
          <circle cx="3.5" cy="-2" r="2" fill="var(--map-eye)" />
          <ellipse cx="0" cy="3.5" rx="2.2" ry="3" fill="var(--map-stone-mid)" />
          <path d="M-7,10 h6 M1,8 h6" stroke="var(--map-stone-dark)" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case "east":
      return (
        <g>
          <circle cx="0" cy="-8" r="7" fill="var(--map-sun)" />
          <path d="M-17,11 L-11,-3 Q-9,-7 -5,-6 L5,-6 Q9,-7 11,-3 L17,11 Z" fill="var(--map-grass)" stroke="var(--map-grass-dark)" />
          <path d="M-6,-6 Q0,-2 6,-6" fill="none" stroke="var(--map-grass-dark)" />
          <path d={WAVE} fill="none" stroke="var(--map-coast-glow)" strokeWidth="1.4" />
        </g>
      );
    case "seogwipo":
      return (
        <g>
          <rect x="-17" y="-13" width="11" height="22" fill="var(--map-forest)" />
          <rect x="6" y="-13" width="11" height="22" fill="var(--map-forest)" />
          <rect x="-6" y="-13" width="12" height="22" fill="var(--map-falls)" />
          <path d="M-3,-11 v18 M1,-12 v19 M4,-10 v17" stroke="white" strokeWidth="1.2" />
          <ellipse cx="0" cy="12" rx="15" ry="4" fill="var(--map-coast-glow)" />
        </g>
      );
    case "west":
      return (
        <g>
          <path d="M-17,11 C-16,-1 -10,-14 0,-14 C10,-14 16,-1 17,11 Z" fill="var(--map-forest)" stroke="var(--map-forest-dark)" />
          <path d="M-6,-10 Q-2,-4 -4,4" fill="none" stroke="var(--map-leaf)" strokeWidth="1.2" />
          {[-14, -8, -2, 4, 10].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 14 : 13} r="2" fill="var(--map-sun)" />
          ))}
        </g>
      );
  }
}
