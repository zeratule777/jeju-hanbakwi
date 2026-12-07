"use client";

// 권역별 명소 칸의 작은 사진 타일. 한 줄에 두 장(넓으면 서너 장)이 들어가도록 꼭 필요한 것만 둡니다:
// 사진 · 분류, 기사님께 보여 줄 한글 이름, 여행자 언어 이름, 머무는 시간.
// 누르면 엽서처럼 뒤집혀 뒷면에 한 줄 소개 · 우표(권역 색) · 소인이 보이고,
// 소개 글 · 요금 · 지도 같은 나머지는 뒷면의 '자세히 보기'로 여는 창(SpotDetail)에 있습니다.
// 뒤집기 각도 · 시간은 globals.css 의 .postcard, 소인 글씨 · 기울기는 lib/postcard.ts 에 있습니다.
import { useEffect, useRef, useState } from "react";
import { Clock, RotateCcw } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { LocalNames } from "./LocalNames";
import { spotBlurb } from "@/lib/foreignerSpots";
import { postmarkText, postmarkTilt } from "@/lib/postcard";
import type { ForeignerSpotDto } from "@/lib/types";
import type { PageLang } from "@/lib/i18n/lang";
import type { ForeignerMessages } from "@/lib/i18n/messages";

export function SpotTile({
  spot,
  lang,
  t,
  color,
  backLabel,
  onOpen,
}: {
  spot: ForeignerSpotDto;
  lang: PageLang;
  t: ForeignerMessages["spots"];
  color: string; // 권역 색(그림과 같은 색으로 어느 권역인지 표시)
  backLabel: string; // 뒷면에서 앞면으로 돌아가는 단추 글('사진 다시 보기')
  onOpen: (spot: ForeignerSpotDto) => void;
}) {
  const kind = t.kinds[spot.kind as keyof typeof t.kinds] ?? spot.kind;
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLButtonElement>(null);
  const backId = `postcard-${spot.slug}`;

  // 보이지 않는 면은 inert 로 막으므로, 키보드 초점도 보이는 면으로 옮겨 줍니다(초점이 사라지지 않게).
  // 화면이 다시 그려져 inert 가 풀린 뒤에 옮겨야 해서 effect 에서 합니다. 처음 그릴 때는 옮기지 않습니다.
  const moveFocus = useRef(false);
  const flip = (next: boolean) => {
    moveFocus.current = true;
    setFlipped(next);
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (flipped ? detailsRef : frontRef).current?.focus();
  }, [flipped]);

  return (
    <li className="postcard" data-flipped={flipped || undefined}>
      <div className="postcard-card">
        <button
          ref={frontRef}
          type="button"
          onClick={() => flip(true)}
          aria-expanded={flipped}
          aria-controls={backId}
          inert={flipped}
          className="postcard-face flex h-full w-full flex-col overflow-hidden rounded-card border border-t-4 border-line bg-surface text-left shadow-sm transition-colors hover:border-primary focus-visible:border-primary"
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

        <div
          id={backId}
          inert={!flipped}
          className="postcard-face postcard-back flex flex-col overflow-hidden rounded-card border border-t-4 border-line bg-surface p-3 shadow-sm"
          style={{ borderTopColor: color }}
        >
          {/* 뒷면 아무 데나 누르면 앞면으로(음식 카드의 재료 덮개와 같은 손버릇). 글자 · 단추는 그 위에 얹습니다. */}
          <button type="button" onClick={() => flip(false)} aria-label={`${spot.ko} — ${backLabel}`} className="absolute inset-0" />
          <div className="pointer-events-none relative flex items-start justify-between gap-2">
            <p lang="ko" className="break-keep text-sm font-bold leading-snug">
              {spot.ko}
            </p>
            {/* 우표: 권역 색 점선 테두리 */}
            <span className="shrink-0 rounded-sm border-2 border-dotted px-1.5 py-1 text-[10px] font-bold leading-none" style={{ borderColor: color, color }} aria-hidden="true">
              {kind}
            </span>
          </div>
          <p className="pointer-events-none relative mt-1.5 line-clamp-4 break-keep text-xs leading-relaxed text-ink">{spotBlurb(spot, lang)}</p>
          {/* 소인: 꾸밈이라 화면 읽기 프로그램에는 숨깁니다(이름은 위에 이미 있음). */}
          <svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute bottom-9 right-2 h-14 w-14 opacity-60"
            style={{ transform: `rotate(${postmarkTilt(spot.slug)}deg)` }}
            aria-hidden="true"
          >
            <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="1.5" />
            <circle cx="32" cy="32" r="22" fill="none" stroke={color} strokeWidth="1" />
            {/* 8자가 넘는 이름은 안쪽 원(지름 44) 안에 들어가게 글자 폭을 줄입니다. */}
            <text x="32" y="35.5" textAnchor="middle" fontSize="9" fontWeight="700" fill={color} {...(postmarkText(spot.roman).length > 7 ? { textLength: 38, lengthAdjust: "spacingAndGlyphs" } : {})}>
              {postmarkText(spot.roman)}
            </text>
          </svg>
          <div className="relative mt-auto flex items-center justify-between gap-2 pt-2">
            <span className="pointer-events-none inline-flex min-w-0 items-center gap-1 text-[11px] leading-tight text-muted">
              <RotateCcw size={11} aria-hidden="true" />
              {backLabel}
            </span>
            <button
              ref={detailsRef}
              type="button"
              onClick={() => onOpen(spot)}
              aria-haspopup="dialog"
              className="shrink-0 whitespace-nowrap rounded-pill bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark"
            >
              {t.details}
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
