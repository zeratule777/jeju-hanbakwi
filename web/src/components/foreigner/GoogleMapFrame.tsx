"use client";

// 장소 이름으로 구글 지도를 띄우는 칸. 지도 글자를 영어 · 중국어 · 한국어로 바꿀 수 있습니다.
// 지도가 막히거나 인터넷이 느려도 화면이 비지 않도록, 뒤에 안내 글을 깔고 '지도에서 열기' 링크를 항상 둡니다.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { chip } from "@/components/ui";
import { googleMapEmbedUrl, googleMapLinkUrl, type MapLang } from "@/lib/googleMap";

const LANG_LABEL: Record<MapLang, string> = { en: "English", "zh-CN": "中文", ko: "한국어" };

export function GoogleMapFrame({ query, label }: { query: string; label: string }) {
  const [lang, setLang] = useState<MapLang>("en");
  const src = googleMapEmbedUrl(query, lang);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5" role="group" aria-label="지도 글자 언어">
          {(Object.keys(LANG_LABEL) as MapLang[]).map((key) => (
            <button key={key} type="button" aria-pressed={lang === key} onClick={() => setLang(key)} className={`${chip(lang === key)} !px-3 !py-1 text-xs`}>
              {LANG_LABEL[key]}
            </button>
          ))}
        </div>
        <a
          href={googleMapLinkUrl(query)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
        >
          Google 지도에서 열기
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      {/* 주소가 바뀌면 key 로 새로 그려, '불러오는 중' 표시가 장소마다 다시 나오게 합니다. */}
      <MapBox key={src} src={src} label={label} />
    </div>
  );
}

function MapBox({ src, label }: { src: string; label: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-sand">
      {!loaded && (
        <p className="absolute inset-0 flex items-center justify-center text-sm text-muted" aria-live="polite">
          지도를 불러오는 중이에요…
        </p>
      )}
      <iframe
        src={src}
        title={`${label} 지도`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setLoaded(true)}
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
