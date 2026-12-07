"use client";

// 네 권역 그림 + 명소 20곳을 하나로 합친 칸.
// 예전에는 '권역 그림(권역마다 따로 고른 추천 명소 16곳)'과 '명소 사진 카드 20장'이 따로 있어 같은 권역을 두 번 고르고,
// 두 목록의 명소가 서로 달라 헷갈렸습니다. 이제 그림 · 칩 · 사진 타일이 '고른 권역' 하나를 함께 씁니다.
//   위: 권역 그림 + 칩(전체 · 네 권역, 개수) + 고른 권역의 한 줄 소개
//   아래: 그 권역의 명소 사진 타일(2열). 누르면 자세히 보기 창
// 계산(권역 ↔ 칩 · 개수 · '더 보기')은 lib/foreignerSpots.ts, 불러오기는 hooks/useForeignerSpots.ts 에 있습니다.
import { useState } from "react";
import { BadgeCheck, ChevronDown, ChevronUp } from "lucide-react";
import { btnOutline, chip } from "@/components/ui";
import { Empty, Loading } from "@/components/States";
import { SpotDetail } from "./SpotDetail";
import { SpotTile } from "./SpotTile";
import { ZoneMap, subName } from "./ZoneMap";
import { useForeignerSpots } from "@/hooks/useForeignerSpots";
import { AREA_FILTERS, areaToZone, countByArea, countsByZone, mapPins, filterByArea, visibleSpots, zoneToArea, type AreaFilter } from "@/lib/foreignerSpots";
import { ZONES, findZone, toggleZone, type ZoneId } from "@/lib/jejuZones";
import type { ForeignerSpotDto } from "@/lib/types";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

/** 명소의 권역 색(그림과 같은 색). 서버가 모르는 권역이면 선 색. */
function areaColor(area: string): string {
  return findZone(ZONES, areaToZone(area as AreaFilter))?.color ?? "var(--color-line)";
}

export function ZoneSpots({ lang }: { lang: PageLang }) {
  const all = messagesFor(lang);
  const t = all.spots;
  const tz = all.zones;
  const { status, spots, source } = useForeignerSpots();
  const [area, setArea] = useState<AreaFilter>("전체");
  const [expanded, setExpanded] = useState(false);
  const [opened, setOpened] = useState<ForeignerSpotDto | null>(null);

  const zoneId = areaToZone(area);
  const zone = findZone(ZONES, zoneId);
  const counts = countByArea(spots);
  const { shown, hidden } = visibleSpots(filterByArea(spots, area), area, expanded);

  const choose = (next: AreaFilter) => {
    setArea(next);
    setExpanded(false); // 권역을 바꾸면 다시 접힌 상태에서 시작
  };
  // 그림에서 같은 구역을 다시 누르면 선택을 풀고 '전체'로 돌아갑니다.
  const chooseZone = (id: ZoneId) => choose(zoneToArea(toggleZone(zoneId, id)));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-card border border-line bg-surface p-4 shadow-sm md:grid-cols-[1.3fr_1fr] md:items-center md:p-5">
        <ZoneMap lang={lang} selectedId={zoneId} onChoose={chooseZone} pins={mapPins(spots)} counts={status === "ready" ? countsByZone(counts) : null} />

        <div className="space-y-3">
          {/* 그림을 누르기 어려운 사람(키보드 · 작은 화면)을 위해 같은 일을 하는 칩도 둡니다. */}
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.pickLabel}>
            {AREA_FILTERS.map((key) => (
              <button key={key} type="button" aria-pressed={area === key} onClick={() => choose(key)} className={chip(area === key)}>
                {t.areas[key]}
                {status === "ready" && <span className="ml-1.5 opacity-70">{counts[key]}</span>}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {zone ? (
              <>
                <p lang={subName(zone, lang).lang} className="text-xs font-semibold" style={{ color: zone.color }}>
                  {subName(zone, lang).text}
                </p>
                <h3 className="text-lg font-bold">{tz.listTitle(tz.names[zone.id])}</h3>
                <p className="break-keep text-sm text-muted">{tz.leads[zone.id]}</p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold">{tz.emptyTitle}</h3>
                <p className="break-keep text-sm text-muted">{tz.emptyBody}</p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 서버에 닿지 못해 내장 샘플을 보여 주는 중임을 알립니다(오류 상태). */}
      {source === "sample" && (
        <p role="status" className="flex items-start gap-2 rounded-card border border-dashed border-line bg-surface px-4 py-3 text-sm text-muted">
          <BadgeCheck size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          {t.offline}
        </p>
      )}

      {status === "loading" ? (
        <Loading text={t.loading} />
      ) : shown.length === 0 ? (
        <Empty title={t.empty} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((spot) => (
            <SpotTile key={spot.slug} spot={spot} lang={lang} t={t} color={areaColor(spot.area)} backLabel={all.foods.backToPhoto} onOpen={setOpened} />
          ))}
        </ul>
      )}

      {/* '전체'일 때만: 처음 몇 곳 → 모두 펼치기 / 다시 접기 */}
      {(hidden > 0 || (expanded && area === "전체")) && (
        <div className="flex justify-center">
          <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className={btnOutline}>
            {expanded ? t.less : `${t.more} (+${hidden})`}
            {expanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        </div>
      )}

      <SpotDetail spot={opened} lang={lang} onClose={() => setOpened(null)} />
    </div>
  );
}
