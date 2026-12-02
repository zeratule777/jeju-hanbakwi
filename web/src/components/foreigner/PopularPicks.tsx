// 언어별 화면의 '이 나라(언어권) 여행자에게 인기' 카드 줄.
// 명소 20곳에 있는 곳은 그 사진을, 없는 체험 · 음식은 추천에 붙인 사진을 씁니다(사진 아래 출처 표시). 한글 이름은 기사님께 보여 줄 수 있게 크게.
// 내용 · 근거는 lib/popularPicks.ts 에 있습니다(번역이 아니라 언어권마다 따로 고른 것).
import { ExternalLink } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { googleMapLinkUrl } from "@/lib/googleMap";
import { LANG_META, type ForeignLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";
import { POPULAR, pickKoreanName, pickPhoto } from "@/lib/popularPicks";

const KIND_TONE = {
  place: "bg-secondary/10 text-secondary",
  food: "bg-primary/10 text-primary",
  experience: "bg-ink/10 text-ink",
} as const;

export function PopularPicks({ lang }: { lang: ForeignLang }) {
  const section = POPULAR[lang];
  const t = messagesFor(lang);
  const openMap = t.map.open;

  return (
    <div className="space-y-3">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {section.picks.map((pick) => {
          const photo = pickPhoto(pick);
          const ko = pickKoreanName(pick);
          return (
            <li key={pick.id} className="flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-sm">
              <div className="relative">
                <SpotImage imageUrl={photo?.src ?? null} title={`${ko} (${pick.local})`} tags={pick.tags} className="aspect-4/3 w-full" />
                <span className={`absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-0.5 text-xs font-semibold backdrop-blur`}>
                  <span className={`rounded-pill px-1.5 ${KIND_TONE[pick.kind]}`}>{section.kinds[pick.kind]}</span>
                </span>
              </div>
              {photo && (
                <p className="truncate px-4 pt-1.5 text-[11px] text-muted">
                  {t.spots.photo}:{" "}
                  <a href={photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">
                    {photo.author} · {photo.license}
                  </a>
                </p>
              )}
              <div className="flex flex-1 flex-col gap-1.5 p-4 pt-2">
                <h3 lang="ko" className="break-keep text-lg font-bold leading-snug">
                  {ko}
                </h3>
                <p lang={LANG_META[lang].htmlLang} className="text-sm font-medium text-secondary">
                  {pick.local}
                </p>
                <p className="break-keep text-sm text-muted">{pick.reason}</p>
                <a
                  href={googleMapLinkUrl(pick.mapQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold text-secondary hover:underline"
                >
                  {openMap}
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">{section.source}</p>
    </div>
  );
}
