// 제주를 네 권역으로 나눈 단순한 그림. 실제 지도가 아니라 '방향 감각'을 잡아 주는 그림입니다.
// 색은 globals.css 의 토큰(CSS 변수)을 그대로 씁니다.
const ZONES = [
  { name: "제주시", en: "Jeju City · North", spots: "공항 · 동문시장", x: 300, y: 62, color: "var(--color-primary)" },
  { name: "서귀포시", en: "Seogwipo · South", spots: "천지연폭포 · 올레시장", x: 300, y: 244, color: "var(--color-secondary)" },
  { name: "동부", en: "East", spots: "성산일출봉 · 우도", x: 500, y: 162, color: "var(--color-primary-dark)" },
  { name: "서부", en: "West", spots: "협재 · 한림", x: 100, y: 162, color: "var(--color-secondary)" },
];

export function ZoneMap() {
  return (
    <figure className="rounded-card border border-line bg-surface p-4 shadow-sm">
      <svg viewBox="0 0 600 320" className="h-auto w-full" role="img" aria-labelledby="zone-map-title">
        <title id="zone-map-title">한라산을 가운데 둔 제주 네 권역 그림</title>
        {/* 섬: 동서로 긴 타원 */}
        <ellipse cx="300" cy="162" rx="270" ry="120" fill="var(--color-sand)" stroke="var(--color-line)" strokeWidth="3" />
        {/* 권역 나누는 점선 */}
        <line x1="190" y1="60" x2="410" y2="264" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="6 6" />
        <line x1="410" y1="60" x2="190" y2="264" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="6 6" />
        {/* 한라산 */}
        <polygon points="300,128 336,186 264,186" fill="var(--color-ink)" opacity="0.85" />
        <text x="300" y="206" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-ink)">
          한라산 Hallasan
        </text>
        {ZONES.map((zone) => (
          <g key={zone.name}>
            <text x={zone.x} y={zone.y} textAnchor="middle" fontSize="20" fontWeight="800" fill={zone.color}>
              {zone.name}
            </text>
            <text x={zone.x} y={zone.y + 18} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
              {zone.en}
            </text>
            <text x={zone.x} y={zone.y + 36} textAnchor="middle" fontSize="12" fill="var(--color-ink)">
              {zone.spots}
            </text>
          </g>
        ))}
        <text x="580" y="28" textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-muted)">
          ↑ 북 N
        </text>
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted">위치는 대략적인 그림이에요. 실제 거리와 모양은 다릅니다.</figcaption>
    </figure>
  );
}
