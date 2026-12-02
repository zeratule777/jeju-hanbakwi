"use client";

// 제주를 네 권역으로 나눈 그림. 구역(제주시·서귀포시·동부·서부)을 누르면 그 권역을 고릅니다.
// 무엇을 골랐는지는 부르는 쪽(ZoneSpots)이 갖고 있어, 그림 옆 칩과 아래 명소 타일이 같은 선택을 함께 씁니다.
// 실제 지도가 아니라 '방향 감각'을 잡아 주는 그림이라, 섬은 타원 · 경계는 한라산에서 뻗은 대각선으로 단순하게 그립니다.
// 이름 · 안내는 화면 언어(lang)로, 그 아래 작은 글씨에 한국어 화면은 영어 이름을, 외국어 화면은 한글 이름(표지판과 맞춰 보기용)을 둡니다.
import { useId } from "react";
import { ZONES, type Zone, type ZoneId } from "@/lib/jejuZones";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

// 한라산(가운데)에서 대각선 방향으로 그림 밖까지 뻗은 삼각형 네 개. 타원으로 잘라 내면 네 구역이 됩니다.
const CENTER = "300,162";
const SECTORS: Record<ZoneId, string> = {
  jeju: `${CENTER} -250,-348 850,-348`, // 북
  east: `${CENTER} 850,-348 850,672`, // 동
  seogwipo: `${CENTER} 850,672 -250,672`, // 남
  west: `${CENTER} -250,672 -250,-348`, // 서
};

/** 그림 속 이름 아래 작은 글씨: 한국어 화면은 영어 이름, 외국어 화면은 한글 이름 */
export function subName(zone: Zone, lang: PageLang): { text: string; lang: string } {
  return lang === "ko" ? { text: zone.en, lang: "en" } : { text: zone.name, lang: "ko" };
}

export function ZoneMap({ lang, selectedId, onChoose }: { lang: PageLang; selectedId: ZoneId | null; onChoose: (id: ZoneId) => void }) {
  const t = messagesFor(lang).zones;
  const clipId = useId(); // 같은 화면에 그림이 둘 있어도 잘라 내기 id 가 겹치지 않게

  return (
    <figure className="space-y-2">
      <svg viewBox="0 0 600 320" className="h-auto w-full select-none" role="group" aria-labelledby={`${clipId}-title`}>
        <title id={`${clipId}-title`}>{t.svgTitle}</title>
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
            <ZoneArea key={zone.id} zone={zone} label={t.areaLabel(t.names[zone.id])} points={SECTORS[zone.id]} active={selectedId === zone.id} dimmed={selectedId !== null && selectedId !== zone.id} onChoose={onChoose} />
          ))}
        </g>

        {/* 섬 테두리는 구역 위에 그려 선이 또렷하게 */}
        <ellipse cx="300" cy="162" rx="270" ry="120" fill="none" stroke="var(--color-line)" strokeWidth="3" pointerEvents="none" />

        {/* 한라산과 글자는 누르는 데 방해되지 않게 pointerEvents 를 끕니다. */}
        <g pointerEvents="none">
          <polygon points="300,128 336,186 264,186" fill="var(--color-ink)" opacity="0.85" />
          <text x="300" y="206" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-ink)">
            {t.hallasan}
          </text>
          {ZONES.map((zone) => (
            <g key={zone.id}>
              <text x={zone.label.x} y={zone.label.y} textAnchor="middle" fontSize="22" fontWeight="800" fill={zone.color}>
                {t.names[zone.id]}
              </text>
              <text x={zone.label.x} y={zone.label.y + 18} textAnchor="middle" fontSize="11" fill="var(--color-muted)" lang={subName(zone, lang).lang}>
                {subName(zone, lang).text}
              </text>
            </g>
          ))}
          <text x="580" y="28" textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-muted)">
            {t.north}
          </text>
        </g>
      </svg>
      <figcaption className="text-center text-xs text-muted">{t.caption}</figcaption>
    </figure>
  );
}

/** 그림 속 한 구역. 마우스·터치로 누르거나, Tab 으로 와서 Enter·Space 로 고를 수 있습니다. */
function ZoneArea({
  zone,
  label,
  points,
  active,
  dimmed,
  onChoose,
}: {
  zone: Zone;
  label: string;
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
      aria-label={label}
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
