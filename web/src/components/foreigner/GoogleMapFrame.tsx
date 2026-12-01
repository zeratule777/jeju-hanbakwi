"use client";

// 장소 이름으로 구글 지도를 띄우는 칸. 지도 글자를 여행자의 언어 ↔ 한국어(기사님께 보여 줄 때)로 바꿀 수 있습니다.
// 지도가 막히거나 인터넷이 느려도 화면이 비지 않도록, 뒤에 안내 글을 깔고 '지도에서 열기' 링크를 항상 둡니다.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { chip } from "@/components/ui";
import { googleMapEmbedUrl, googleMapLinkUrl, type MapLang } from "@/lib/googleMap";
import { LANG_META, type PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export function GoogleMapFrame({ query, label, lang }: { query: string; label: string; lang: PageLang }) {
  const langs = LANG_META[lang].mapLangs;
  const t = messagesFor(lang).map;
  const [mapLang, setMapLang] = useState<MapLang>(langs[0]);
  const src = googleMapEmbedUrl(query, mapLang);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.langsLabel}>
          {langs.map((key) => (
            <button key={key} type="button" aria-pressed={mapLang === key} onClick={() => setMapLang(key)} className={`${chip(mapLang === key)} !px-3 !py-1 text-xs`}>
              {t.langLabels[key]}
            </button>
          ))}
        </div>
        <a
          href={googleMapLinkUrl(query)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
        >
          {t.open}
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      {/* 주소가 바뀌면 key 로 새로 그려, '불러오는 중' 표시가 장소마다 다시 나오게 합니다. */}
      <MapBox key={src} src={src} title={t.frameTitle(label)} loadingText={t.loading} />
    </div>
  );
}

function MapBox({ src, title, loadingText }: { src: string; title: string; loadingText: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-sand">
      {!loaded && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted" aria-live="polite">
          {loadingText}
        </p>
      )}
      <iframe
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setLoaded(true)}
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
