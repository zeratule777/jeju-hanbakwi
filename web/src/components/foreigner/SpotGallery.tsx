"use client";

// 외국인 여행자용 명소 20곳을 사진 카드로 보여 줍니다. 위의 칩으로 권역을 고릅니다.
// 카드에는 기사님께 보여 줄 한글 이름을 크게, 여행자의 언어로 된 이름과 소리 나는 대로를 작게 둡니다.
// 소개 글은 한국어 화면이면 한국어 한마디(tip_ko), 외국어 화면이면 그 언어의 소개(blurb_en · zh · ja)입니다.
// 계산(거르기 · 개수 · 소개 고르기)은 lib/foreignerSpots.ts, 불러오기는 hooks/useForeignerSpots.ts 에 있습니다.
import { useState } from "react";
import { BadgeCheck, Clock, CloudRain, Languages, Ticket } from "lucide-react";
import { chip } from "@/components/ui";
import { Empty, Loading } from "@/components/States";
import { SpotImage } from "@/components/SpotImage";
import { LocalNames } from "./LocalNames";
import { useForeignerSpots } from "@/hooks/useForeignerSpots";
import { AREA_FILTERS, countByArea, filterByArea, spotBlurb, type AreaFilter } from "@/lib/foreignerSpots";
import type { ForeignerSpotDto } from "@/lib/types";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor, type ForeignerMessages } from "@/lib/i18n/messages";

const badge = "inline-flex items-center gap-1 rounded-pill bg-sand px-2.5 py-0.5 text-xs font-medium text-muted";

function SpotPhotoCard({ spot, lang, t }: { spot: ForeignerSpotDto; lang: PageLang; t: ForeignerMessages["spots"] }) {
  const kind = t.kinds[spot.kind as keyof typeof t.kinds] ?? spot.kind;
  const area = t.areas[spot.area as AreaFilter] ?? spot.area;
  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <div className="relative">
        <SpotImage imageUrl={spot.image_url} title={`${spot.ko} (${spot.en})`} tags={[spot.kind]} className="aspect-4/3 w-full" />
        <span className="absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-0.5 text-xs font-semibold text-ink backdrop-blur">
          {kind} · {area}
        </span>
      </div>
      {/* 사진 출처: CC0 · 퍼블릭 도메인이라 의무는 아니지만 고마움의 뜻으로 표시 */}
      {spot.image_credit && (
        <p className="truncate px-4 pt-1.5 text-[11px] text-muted">
          {t.photo}:{" "}
          {spot.image_source_url ? (
            <a href={spot.image_source_url} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">
              {spot.image_credit}
            </a>
          ) : (
            spot.image_credit
          )}
        </p>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4 pt-2">
        <div>
          <h3 lang="ko" className="break-keep text-lg font-bold leading-snug">
            {spot.ko}
          </h3>
          <LocalNames item={spot} lang={lang} className="text-sm font-medium text-secondary" />
          <p className="text-xs text-muted">{spot.roman}</p>
        </div>
        <p className="line-clamp-3 break-keep text-sm text-muted">{spotBlurb(spot, lang)}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1" aria-label={t.infoLabel}>
          <li className={badge}>
            <Clock size={12} aria-hidden="true" />
            {t.stay(spot.stay_minutes)}
          </li>
          <li className={badge}>
            <Ticket size={12} aria-hidden="true" />
            {spot.free ? t.free : t.paid}
          </li>
          {spot.indoor && (
            <li className={badge}>
              <CloudRain size={12} aria-hidden="true" />
              {t.rainOk}
            </li>
          )}
          {spot.english_sign && (
            <li className={badge}>
              <Languages size={12} aria-hidden="true" />
              {t.englishSign}
            </li>
          )}
        </ul>
      </div>
    </li>
  );
}

export function SpotGallery({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).spots;
  const { status, spots, source } = useForeignerSpots();
  const [area, setArea] = useState<AreaFilter>("전체");

  if (status === "loading") return <Loading text={t.loading} />;

  const counts = countByArea(spots);
  const shown = filterByArea(spots, area);

  return (
    <div className="space-y-4">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label={t.pickLabel}>
        {AREA_FILTERS.map((key) => (
          <button key={key} type="button" aria-pressed={area === key} onClick={() => setArea(key)} className={chip(area === key)}>
            {t.areas[key]} {counts[key]}
          </button>
        ))}
      </div>

      {/* 서버에 닿지 못해 내장 샘플을 보여 주는 중임을 알립니다(오류 상태). */}
      {source === "sample" && (
        <p role="status" className="flex items-start gap-2 rounded-card border border-dashed border-line bg-surface px-4 py-3 text-sm text-muted">
          <BadgeCheck size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          {t.offline}
        </p>
      )}

      {shown.length === 0 ? (
        <Empty title={t.empty} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((spot) => (
            <SpotPhotoCard key={spot.slug} spot={spot} lang={lang} t={t} />
          ))}
        </ul>
      )}
    </div>
  );
}
