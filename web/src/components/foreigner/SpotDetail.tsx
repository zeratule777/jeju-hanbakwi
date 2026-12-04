"use client";

// 명소 타일을 누르면 열리는 자세히 보기 창. 좁은 화면에서는 아래에서 올라오는 시트, 넓은 화면에서는 가운데 창입니다.
// 브라우저의 <dialog> 를 써서 Esc 로 닫기 · 창 안에 초점 가두기를 따로 만들지 않아도 되게 했습니다.
import { useEffect, useRef } from "react";
import { Clock, CloudRain, ExternalLink, Languages, Ticket, X } from "lucide-react";
import { btnPrimary } from "@/components/ui";
import { LocalNames } from "./LocalNames";
import { SpotGallery } from "./SpotGallery";
import { googleMapLinkUrl } from "@/lib/googleMap";
import { spotBlurb } from "@/lib/foreignerSpots";
import { galleryItems } from "@/lib/spotGallery";
import type { ForeignerSpotDto } from "@/lib/types";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

const badge = "inline-flex items-center gap-1 rounded-pill bg-sand px-2.5 py-0.5 text-xs font-medium text-muted";

export function SpotDetail({ spot, lang, onClose }: { spot: ForeignerSpotDto | null; lang: PageLang; onClose: () => void }) {
  const all = messagesFor(lang);
  const t = all.spots;
  const ref = useRef<HTMLDialogElement>(null);

  // spot 이 생기면 창을 열고, 없어지면 닫습니다(열고 닫기는 부르는 쪽 상태 하나로).
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (spot && !dialog.open) dialog.showModal();
    if (!spot && dialog.open) dialog.close();
  }, [spot]);

  return (
    <dialog
      ref={ref}
      aria-label={spot ? `${spot.ko} · ${t.details}` : t.details}
      onClose={onClose}
      // 창 바깥(어두운 바탕)을 누르면 닫습니다. 창 안을 누르면 target 이 안쪽 요소라 닫히지 않습니다.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-card bg-surface text-ink shadow-xl backdrop:bg-ink/60 sm:my-auto sm:max-w-lg sm:rounded-card"
    >
      {spot && (
        <div className="relative">
          {/* key: 다른 명소를 열면 갤러리를 새로 만들어 첫 사진부터 보여 줍니다 */}
          <SpotGallery
            key={spot.slug}
            items={galleryItems(spot)}
            title={`${spot.ko} (${spot.en})`}
            tags={[spot.kind]}
            labels={{ prev: all.hero.prev, next: all.hero.next, photo: t.photo }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur hover:bg-ink/85"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <div className="space-y-3 p-5 pt-2">
            <div>
              <p className="text-xs font-semibold text-muted">
                {t.kinds[spot.kind as keyof typeof t.kinds] ?? spot.kind} · {t.areas[spot.area as keyof typeof t.areas] ?? spot.area}
              </p>
              <h3 lang="ko" className="break-keep text-2xl font-bold leading-snug">
                {spot.ko}
              </h3>
              <LocalNames item={spot} lang={lang} className="text-sm font-medium text-secondary" />
              <p className="text-xs text-muted">{spot.roman}</p>
            </div>
            <p className="break-keep text-sm leading-relaxed">{spotBlurb(spot, lang)}</p>
            <ul className="flex flex-wrap gap-1.5" aria-label={t.infoLabel}>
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
            <a href={googleMapLinkUrl(spot.map_query)} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} w-full`}>
              {all.zones.openMap}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
