// 권역별 명소 칸의 작은 사진 타일. 한 줄에 두 장(넓으면 서너 장)이 들어가도록 꼭 필요한 것만 둡니다:
// 사진 · 분류, 기사님께 보여 줄 한글 이름, 여행자 언어 이름, 머무는 시간.
// 소개 글 · 요금 · 지도 같은 나머지는 누르면 열리는 자세히 보기 창(SpotDetail)에 있습니다.
import { Clock } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { LocalNames } from "./LocalNames";
import type { ForeignerSpotDto } from "@/lib/types";
import type { PageLang } from "@/lib/i18n/lang";
import type { ForeignerMessages } from "@/lib/i18n/messages";

export function SpotTile({
  spot,
  lang,
  t,
  color,
  onOpen,
}: {
  spot: ForeignerSpotDto;
  lang: PageLang;
  t: ForeignerMessages["spots"];
  color: string; // 권역 색(그림과 같은 색으로 어느 권역인지 표시)
  onOpen: (spot: ForeignerSpotDto) => void;
}) {
  const kind = t.kinds[spot.kind as keyof typeof t.kinds] ?? spot.kind;
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(spot)}
        aria-haspopup="dialog"
        className="flex h-full w-full flex-col overflow-hidden rounded-card border border-t-4 border-line bg-surface text-left shadow-sm transition-colors hover:border-primary focus-visible:border-primary"
        style={{ borderTopColor: color }}
      >
        <span className="relative block w-full">
          <SpotImage imageUrl={spot.image_url} title={`${spot.ko} (${spot.en})`} tags={[spot.kind]} className="aspect-4/3 w-full" />
          <span className="absolute left-2 top-2 rounded-pill bg-surface/90 px-2 py-0.5 text-[11px] font-semibold text-ink backdrop-blur">{kind}</span>
        </span>
        <span className="flex flex-1 flex-col gap-0.5 p-3">
          <span lang="ko" className="break-keep font-bold leading-snug">
            {spot.ko}
          </span>
          <LocalNames as="span" item={spot} lang={lang} className="block truncate text-xs font-medium text-secondary" />
          <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs text-muted">
            <Clock size={12} aria-hidden="true" />
            {t.stay(spot.stay_minutes)}
          </span>
        </span>
      </button>
    </li>
  );
}
