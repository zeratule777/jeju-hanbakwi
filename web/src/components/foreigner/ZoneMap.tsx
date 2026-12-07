"use client";

// 제주를 네 권역으로 나눈 그림. 구역(제주시·서귀포시·동부·서부)을 누르면 그 권역을 고릅니다.
// 무엇을 골랐는지는 부르는 쪽(ZoneSpots)이 갖고 있어, 그림 옆 칩과 아래 명소 타일이 같은 선택을 함께 씁니다.
// 실제 해안선을 줄인 곡선 위에 권역 면 · 명소 핀 · 권역 상징물 · 바다 쪽 이름표(이름 + 곳 수)를 그립니다.
// 모양 숫자는 lib/jejuMap.ts 에 있고(앱도 같은 숫자), 이 파일은 그리기만 합니다.
import { useId, type CSSProperties } from "react";
import { MAP_STAMP_RING, PUSHPIN, mapStampFor, pinDropDelayMs } from "@/lib/mapStamp";
import { ZONES, type Zone, type ZoneId } from "@/lib/jejuZones";
import { BOUNDARY_ENDS, HALLASAN, MAP_VIEW, PILLS, SECTORS, SYMBOLS, SYMBOL_SCALE, UDO, coastPath, pillCenter, pillWidth, project } from "@/lib/jejuMap";
import type { MapPin } from "@/lib/foreignerSpots";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";
import { ZoneSymbol } from "./ZoneSymbol";

/** 그림 속 이름 아래 작은 글씨: 한국어 화면은 영어 이름, 외국어 화면은 한글 이름 */
export function subName(zone: Zone, lang: PageLang): { text: string; lang: string } {
  return lang === "ko" ? { text: zone.en, lang: "en" } : { text: zone.name, lang: "ko" };
}

const COAST = coastPath();
const points = (list: [number, number][]) => list.map((p) => p.join(",")).join(" ");

export function ZoneMap({
  lang,
  selectedId,
  onChoose,
  pins,
  counts,
}: {
  lang: PageLang;
  selectedId: ZoneId | null;
  onChoose: (id: ZoneId) => void;
  pins: MapPin[];
  counts: Record<ZoneId, number> | null; // 불러오는 중이면 null(곳 수 동그라미를 숨김)
}) {
  const t = messagesFor(lang).zones;
  const uid = useId(); // 같은 화면에 그림이 둘 있어도 id 가 겹치지 않게
  const clipId = `${uid}-coast`;
  const dimmed = (id: ZoneId) => selectedId !== null && selectedId !== id;
  const selectedZone = ZONES.find((zone) => zone.id === selectedId);
  // 고른 권역 핀의 떨어지는 차례(0부터)
  const dropOrder = new Map(pins.filter((pin) => pin.zone === selectedId).map((pin, i) => [pin.key, i]));

  return (
    <figure className="space-y-2">
      <svg
        viewBox={`${MAP_VIEW.x} ${MAP_VIEW.y} ${MAP_VIEW.width} ${MAP_VIEW.height}`}
        className="zone-map h-auto w-full select-none overflow-hidden rounded-xl"
        role="group"
        aria-labelledby={`${uid}-title`}
      >
        <title id={`${uid}-title`}>{t.svgTitle}</title>
        <defs>
          <clipPath id={clipId}>
            <path d={COAST} />
          </clipPath>
        </defs>

        <rect x={MAP_VIEW.x} y={MAP_VIEW.y} width={MAP_VIEW.width} height={MAP_VIEW.height} fill="var(--map-sea)" />
        <path d={COAST} fill="var(--map-land)" />

        {/* 누를 수 있는 네 구역(해안선으로 잘라 땅만) */}
        <g clipPath={`url(#${clipId})`}>
          {ZONES.map((zone) => (
            <ZoneArea key={zone.id} zone={zone} label={t.areaLabel(t.names[zone.id])} active={selectedId === zone.id} dimmed={dimmed(zone.id)} onChoose={onChoose} />
          ))}
        </g>

        {/* 아래부터는 꾸밈 · 글자라 누르는 데 방해되지 않게 pointerEvents 를 끕니다(이름표만 예외). */}
        <g pointerEvents="none">
          <g clipPath={`url(#${clipId})`} stroke="white" strokeWidth="1.5" strokeDasharray="4 4">
            {BOUNDARY_ENDS.map(([x, y]) => (
              <line key={`${x},${y}`} x1={HALLASAN[0]} y1={HALLASAN[1]} x2={x} y2={y} />
            ))}
          </g>
          <path d={COAST} fill="none" stroke="var(--map-coast-glow)" strokeOpacity="0.55" strokeWidth="5" />
          <path d={COAST} fill="none" stroke="var(--map-coast)" strokeWidth="1" />
          <ellipse cx={UDO.x} cy={UDO.y} rx={UDO.rx} ry={UDO.ry} fill="var(--map-land)" stroke="var(--map-coast)" />

          {/* 한라산: 눈 덮인 꼭대기 */}
          <path d={`M${HALLASAN[0]},${HALLASAN[1] - 13} l11,16 h-22z`} fill="var(--map-peak)" />
          <path d={`M${HALLASAN[0]},${HALLASAN[1] - 13} l4,6 h-8z`} fill="white" />
          <text x={HALLASAN[0]} y={HALLASAN[1] + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-ink)">
            {t.hallasan}
          </text>

          {ZONES.map((zone) => (
            <g
              key={zone.id}
              transform={`translate(${SYMBOLS[zone.id].join(",")}) scale(${SYMBOL_SCALE})`}
              opacity={dimmed(zone.id) ? 0.35 : 1}
              className="transition-opacity duration-200"
            >
              <ZoneSymbol id={zone.id} />
            </g>
          ))}

          {/* 고른 권역에 찍히는 입국 도장(상징물 둘레). key 로 고를 때마다 새로 찍히고, 핀은 그 위에 그립니다. */}
          {selectedZone && <MapStamp key={selectedZone.id} zone={selectedZone} />}

          {/* 핀은 상징물 위에 그려, 혹시 가까워져도 핀이 보이게.
              고른 권역의 핀은 도장 다음에 하나씩 떨어집니다(key 에 권역을 넣어 고를 때마다 다시). */}
          {pins.map((pin) => {
            const [x, y] = project(pin.lat, pin.lng);
            const zone = ZONES.find((z) => z.id === pin.zone);
            const order = dropOrder.get(pin.key);
            const drop = order !== undefined;
            return (
              <g
                key={drop ? `${pin.key}-${selectedId}` : pin.key}
                opacity={dimmed(pin.zone) ? 0.2 : 1}
                className={drop ? "map-pin-drop" : "transition-opacity duration-200"}
                style={drop ? ({ "--pin-delay": `${pinDropDelayMs(order ?? 0)}ms` } as CSSProperties) : undefined}
              >
                <Pushpin x={x} y={y} color={zone?.color ?? "var(--color-muted)"} />
              </g>
            );
          })}

          <text x={MAP_VIEW.x + MAP_VIEW.width - 10} y="18" textAnchor="end" fontSize="12" fontWeight="700" fill="var(--color-muted)">
            {t.north}
          </text>
        </g>

        {/* 바다 쪽 이름표. 땅이 좁은 폰에서도 글자가 그림과 겹치지 않게 바다에 둡니다. 눌러도 그 권역을 고릅니다. */}
        {ZONES.map((zone) => (
          <ZonePill key={zone.id} zone={zone} name={t.names[zone.id]} count={counts?.[zone.id] ?? null} dimmed={dimmed(zone.id)} onChoose={onChoose} />
        ))}
      </svg>
      <figcaption className="text-center text-xs text-muted">{t.caption}</figcaption>
    </figure>
  );
}

/** 그림 속 한 구역. 마우스·터치로 누르거나, Tab 으로 와서 Enter·Space 로 고를 수 있습니다. */
function ZoneArea({ zone, label, active, dimmed, onChoose }: { zone: Zone; label: string; active: boolean; dimmed: boolean; onChoose: (id: ZoneId) => void }) {
  return (
    <polygon
      points={points(SECTORS[zone.id])}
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
      fillOpacity={active ? 0.28 : dimmed ? 0.06 : 0.16}
      className="cursor-pointer outline-none transition-[fill-opacity] duration-200 hover:[fill-opacity:0.24] focus-visible:[fill-opacity:0.24]"
    />
  );
}

/** 압정 핀: 바늘 끝(x, y)이 명소 자리. 끝에 옅은 그림자, 회색 바늘, 권역 색 머리 + 작은 반짝임. */
function Pushpin({ x, y, color }: { x: number; y: number; color: string }) {
  const [hx, hy] = [x + PUSHPIN.head[0], y + PUSHPIN.head[1]];
  return (
    <>
      <ellipse cx={x} cy={y + 1} rx={PUSHPIN.shadow.rx} ry={PUSHPIN.shadow.ry} fill="var(--color-ink)" opacity="0.18" />
      <line x1={x} y1={y} x2={hx - 1} y2={hy + 3} stroke="var(--color-muted)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={hx} cy={hy} r={PUSHPIN.headR} fill={color} stroke="white" strokeWidth="1" />
      <circle cx={hx - 1.6} cy={hy - 1.6} r="1.5" fill="white" opacity="0.7" />
    </>
  );
}

/** 지도 위 도장: 바깥 실선 · 안쪽 점선 두 고리, 권역 색 잉크, 구역 머리 도장과 같은 '쾅' 움직임(.map-stamp). */
function MapStamp({ zone }: { zone: Zone }) {
  const { center, tilt } = mapStampFor(zone.id);
  return (
    <g transform={`translate(${center.join(",")})`} aria-hidden="true">
      <g className="map-stamp is-stamping" style={{ "--tilt": `${tilt}deg` } as CSSProperties} stroke={zone.color} fill="none">
        <circle r={MAP_STAMP_RING.outer} strokeWidth="2.5" />
        <circle r={MAP_STAMP_RING.inner} strokeWidth="1" strokeDasharray="3 3" />
      </g>
    </g>
  );
}

/** 이름표: 흰 알약 + 권역 이름 + 곳 수 동그라미. 같은 일을 하는 구역 버튼이 있어 화면 읽기 프로그램에는 숨깁니다. */
function ZonePill({ zone, name, count, dimmed, onChoose }: { zone: Zone; name: string; count: number | null; dimmed: boolean; onChoose: (id: ZoneId) => void }) {
  const width = pillWidth(name) - (count === null ? 24 : 0);
  const [cx, cy] = pillCenter(PILLS[zone.id], width);
  const left = cx - width / 2;
  return (
    <g aria-hidden="true" onClick={() => onChoose(zone.id)} opacity={dimmed ? 0.35 : 1} className="cursor-pointer transition-opacity duration-200">
      <rect x={left} y={cy - 14} width={width} height="28" rx="14" fill="white" stroke={zone.color} strokeWidth="1.5" />
      <text x={left + 14} y={cy} dominantBaseline="central" fontSize="13" fontWeight="700" fill={zone.color}>
        {name}
      </text>
      {count !== null && (
        <>
          <circle cx={left + width - 15} cy={cy} r="10" fill={zone.color} />
          <text x={left + width - 15} y={cy} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="white">
            {count}
          </text>
        </>
      )}
    </g>
  );
}
