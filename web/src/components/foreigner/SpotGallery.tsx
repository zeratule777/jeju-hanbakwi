"use client";

// 외국인 여행자용 명소 20곳을 사진 카드로 보여 줍니다. 위의 칩으로 권역을 고릅니다.
// 카드에는 기사님께 보여 줄 한글 이름을 크게, 영어 · 중국어 이름과 소리 나는 대로를 작게 둡니다.
// 계산(거르기 · 개수 · 시간 표시)은 lib/foreignerSpots.ts, 불러오기는 hooks/useForeignerSpots.ts 에 있습니다.
import { useState } from "react";
import { BadgeCheck, Clock, CloudRain, Languages, Ticket } from "lucide-react";
import { chip } from "@/components/ui";
import { Empty, Loading } from "@/components/States";
import { SpotImage } from "@/components/SpotImage";
import { useForeignerSpots } from "@/hooks/useForeignerSpots";
import { AREA_FILTERS, countByArea, filterByArea, stayLabel, type AreaFilter } from "@/lib/foreignerSpots";
import type { ForeignerSpotDto } from "@/lib/types";
import { FOREIGNER } from "@/lib/brand";

const badge = "inline-flex items-center gap-1 rounded-pill bg-sand px-2.5 py-0.5 text-xs font-medium text-muted";

function SpotPhotoCard({ spot }: { spot: ForeignerSpotDto }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <div className="relative">
        <SpotImage imageUrl={spot.image_url} title={`${spot.ko} (${spot.en})`} tags={[spot.kind]} className="aspect-4/3 w-full" />
        <span className="absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-0.5 text-xs font-semibold text-ink backdrop-blur">
          {spot.kind} · {spot.area}
        </span>
      </div>
      {/* 사진 출처: CC0 · 퍼블릭 도메인이라 의무는 아니지만 고마움의 뜻으로 표시 */}
      {spot.image_credit && (
        <p className="truncate px-4 pt-1.5 text-[11px] text-muted">
          사진:{" "}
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
          <h3 className="break-keep text-lg font-bold leading-snug">{spot.ko}</h3>
          <p lang="en" className="text-sm font-medium text-secondary">{spot.en}</p>
          {/* 번역이 아직 없는 줄(빈 문자열)은 줄을 그리지 않습니다 */}
          {spot.zh && (
            <p lang="zh-Hans" className="text-sm text-secondary">
              {spot.zh}
            </p>
          )}
          <p className="text-xs text-muted">{spot.roman}</p>
        </div>
        <p className="line-clamp-2 break-keep text-sm text-muted">{spot.tip_ko}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-1" aria-label="이용 정보">
          <li className={badge}>
            <Clock size={12} aria-hidden="true" />
            {stayLabel(spot.stay_minutes)}
          </li>
          <li className={badge}>
            <Ticket size={12} aria-hidden="true" />
            {spot.free ? "무료" : "유료"}
          </li>
          {spot.indoor && (
            <li className={badge}>
              <CloudRain size={12} aria-hidden="true" />
              비 와도 OK
            </li>
          )}
          {spot.english_sign && (
            <li className={badge}>
              <Languages size={12} aria-hidden="true" />
              영어 안내
            </li>
          )}
        </ul>
      </div>
    </li>
  );
}

export function SpotGallery() {
  const { status, spots, source } = useForeignerSpots();
  const [area, setArea] = useState<AreaFilter>("전체");

  if (status === "loading") return <Loading text={FOREIGNER.spotsLoading} />;

  const counts = countByArea(spots);
  const shown = filterByArea(spots, area);

  return (
    <div className="space-y-4">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="권역 고르기">
        {AREA_FILTERS.map((key) => (
          <button key={key} type="button" aria-pressed={area === key} onClick={() => setArea(key)} className={chip(area === key)}>
            {key} {counts[key]}
          </button>
        ))}
      </div>

      {/* 서버에 닿지 못해 내장 샘플을 보여 주는 중임을 알립니다(오류 상태). */}
      {source === "sample" && (
        <p role="status" className="flex items-start gap-2 rounded-card border border-dashed border-line bg-surface px-4 py-3 text-sm text-muted">
          <BadgeCheck size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
          {FOREIGNER.spotsOffline}
        </p>
      )}

      {shown.length === 0 ? (
        <Empty title={FOREIGNER.spotsEmpty} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((spot) => (
            <SpotPhotoCard key={spot.slug} spot={spot} />
          ))}
        </ul>
      )}
    </div>
  );
}
