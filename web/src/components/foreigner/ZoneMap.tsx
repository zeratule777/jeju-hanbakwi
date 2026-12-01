"use client";

// 제주를 네 권역으로 나눈 그림. 구역(제주시·서귀포시·동부·서부)을 누르면 옆에 그 권역의 추천 명소가 나옵니다.
// 실제 지도가 아니라 '방향 감각'을 잡아 주는 그림이라, 섬은 타원 · 경계는 한라산에서 뻗은 대각선으로 단순하게 그립니다.
import { useId, useState } from "react";
import { ExternalLink, MousePointerClick } from "lucide-react";
import { chip } from "@/components/ui";
import { ZONES, findZone, toggleZone, type Zone, type ZoneId } from "@/lib/jejuZones";
import { googleMapLinkUrl } from "@/lib/googleMap";

// 한라산(가운데)에서 대각선 방향으로 그림 밖까지 뻗은 삼각형 네 개. 타원으로 잘라 내면 네 구역이 됩니다.
const CENTER = "300,162";
const SECTORS: Record<ZoneId, string> = {
  jeju: `${CENTER} -250,-348 850,-348`, // 북
  east: `${CENTER} 850,-348 850,672`, // 동
  seogwipo: `${CENTER} 850,672 -250,672`, // 남
  west: `${CENTER} -250,672 -250,-348`, // 서
};

export function ZoneMap() {
  const [selectedId, setSelectedId] = useState<ZoneId | null>(null);
  const selected = findZone(ZONES, selectedId);
  const clipId = useId(); // 같은 화면에 그림이 둘 있어도 잘라 내기 id 가 겹치지 않게

  const choose = (id: ZoneId) => setSelectedId((current) => toggleZone(current, id));

  return (
    <div className="grid gap-5 rounded-card border border-line bg-surface p-4 shadow-sm md:grid-cols-[1.25fr_1fr] md:p-5">
      <figure className="space-y-3">
        {/* 그림을 누르기 어려운 사람(키보드·작은 화면)을 위해 같은 일을 하는 칩도 둡니다. */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="권역 고르기">
          {ZONES.map((zone) => (
            <button key={zone.id} type="button" aria-pressed={selectedId === zone.id} onClick={() => choose(zone.id)} className={chip(selectedId === zone.id)}>
              {zone.name}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 600 320" className="h-auto w-full select-none" role="group" aria-labelledby={`${clipId}-title`}>
          <title id={`${clipId}-title`}>한라산을 가운데 둔 제주 네 권역 그림. 구역을 누르면 추천 명소가 나와요.</title>
          <defs>
            <clipPath id={clipId}>
              <ellipse cx="300" cy="162" rx="270" ry="120" />
            </clipPath>
          </defs>

          {/* 섬 바탕 */}
          <ellipse cx="300" cy="162" rx="270" ry="120" fill="var(--color-sand)" />

          {/* 누를 수 있는 네 구역 */}
          <g clipPath={`url(#${clipId})`}>
            {ZONES.map((zone) => (
              <ZoneArea key={zone.id} zone={zone} points={SECTORS[zone.id]} active={selectedId === zone.id} dimmed={selectedId !== null && selectedId !== zone.id} onChoose={choose} />
            ))}
          </g>

          {/* 섬 테두리는 구역 위에 그려 선이 또렷하게 */}
          <ellipse cx="300" cy="162" rx="270" ry="120" fill="none" stroke="var(--color-line)" strokeWidth="3" pointerEvents="none" />

          {/* 한라산과 글자는 누르는 데 방해되지 않게 pointerEvents 를 끕니다. */}
          <g pointerEvents="none">
            <polygon points="300,128 336,186 264,186" fill="var(--color-ink)" opacity="0.85" />
            <text x="300" y="206" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-ink)">
              한라산 Hallasan
            </text>
            {ZONES.map((zone) => (
              <g key={zone.id}>
                <text x={zone.label.x} y={zone.label.y} textAnchor="middle" fontSize="22" fontWeight="800" fill={zone.color}>
                  {zone.name}
                </text>
                <text x={zone.label.x} y={zone.label.y + 18} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
                  {zone.en} · {zone.zh}
                </text>
              </g>
            ))}
            <text x="580" y="28" textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-muted)">
              ↑ 북 N
            </text>
          </g>
        </svg>
        <figcaption className="text-center text-xs text-muted">위치는 대략적인 그림이에요. 실제 거리와 모양은 다릅니다.</figcaption>
      </figure>

      <ZoneSpotList zone={selected} />
    </div>
  );
}

/** 그림 속 한 구역. 마우스·터치로 누르거나, Tab 으로 와서 Enter·Space 로 고를 수 있습니다. */
function ZoneArea({
  zone,
  points,
  active,
  dimmed,
  onChoose,
}: {
  zone: Zone;
  points: string;
  active: boolean;
  dimmed: boolean;
  onChoose: (id: ZoneId) => void;
}) {
  return (
    <polygon
      points={points}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={`${zone.name} 명소 보기`}
      onClick={() => onChoose(zone.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault(); // Space 로 화면이 내려가지 않게
          onChoose(zone.id);
        }
      }}
      fill={zone.color}
      fillOpacity={active ? 0.3 : dimmed ? 0.03 : 0.1}
      stroke="var(--color-surface)"
      strokeWidth="3"
      className="cursor-pointer outline-none transition-[fill-opacity] duration-200 hover:[fill-opacity:0.22] focus-visible:[fill-opacity:0.22]"
    />
  );
}

/** 고른 권역의 추천 명소 목록. 아무것도 고르지 않았으면 안내를 보여 줍니다. */
function ZoneSpotList({ zone }: { zone: Zone | null }) {
  if (!zone) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line p-8 text-center text-muted">
        <MousePointerClick size={28} aria-hidden="true" />
        <p className="font-semibold text-ink">그림에서 구역을 눌러 보세요</p>
        <p className="break-keep text-sm">제주시 · 서귀포시 · 동부 · 서부 가운데 하나를 고르면 그곳의 추천 명소가 나와요.</p>
      </div>
    );
  }

  return (
    <section aria-live="polite" aria-label={`${zone.name} 추천 명소`} className="space-y-3">
      <div>
        <p className="text-xs font-semibold" style={{ color: zone.color }}>
          {zone.en} · <span lang="zh-Hans">{zone.zh}</span>
        </p>
        <h3 className="text-lg font-bold">{zone.name} 추천 명소</h3>
        <p className="break-keep text-sm text-muted">{zone.lead}</p>
      </div>
      <ol className="space-y-2">
        {zone.spots.map((spot, i) => (
          <li key={spot.ko} className="flex gap-3 rounded-xl border border-line p-3">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: zone.color }}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="font-bold">{spot.ko}</p>
                <span className="rounded-pill bg-secondary/10 px-2 py-0.5 text-xs font-medium text-secondary">{spot.kind}</span>
              </div>
              <p lang="en" className="text-sm text-muted">
                {spot.en}
              </p>
              <p lang="zh-Hans" className="text-sm text-muted">
                {spot.zh}
              </p>
              <p className="mt-1 break-keep text-sm">{spot.tip}</p>
              <a
                href={googleMapLinkUrl(spot.mapQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
              >
                Google 지도에서 열기
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
