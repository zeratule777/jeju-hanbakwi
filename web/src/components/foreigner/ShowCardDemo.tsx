"use client";

// '기사님께 보여주기' 체험. 목적지나 한마디를 고르고 '크게 보기'를 누르면 화면 가득 한글이 뜹니다.
// 목적지를 고르면 아래에 구글 지도가 함께 나와, 기사님과 위치를 눈으로도 맞출 수 있습니다.
// '소리로 듣기'를 누르면 한국어로 읽어 주고(크롬은 구글 음성), 'Google 번역에서 열기'로 번역 화면도 엽니다.
// 외국인은 읽지 못해도 휴대폰을 내밀기만 하면 되므로, 한글을 가장 크게 · 여행자의 언어로 된 뜻은 작게 둡니다.
// 버튼 · 안내 문구는 화면 언어(lang)를 따르고, 기사님께 보여 줄 한글은 어느 언어 화면이든 그대로입니다.
import { useEffect, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { chip } from "@/components/ui";
import { GoogleMapFrame } from "./GoogleMapFrame";
import { LocalNames } from "./LocalNames";
import { SpeakControls } from "./SpeakControls";
import { useSpeech } from "@/hooks/useSpeech";
import { placeRequestLine, type SpeechSpeed } from "@/lib/speech";
import { DRIVER_LINE, SHOW_PHRASES, SHOW_PLACES, type ShowItem } from "@/lib/foreignerIdeas";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

type Mode = "place" | "phrase";
const MODES: Mode[] = ["place", "phrase"];

export function ShowCardDemo({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).show;
  const [mode, setMode] = useState<Mode>("place");
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [speed, setSpeed] = useState<SpeechSpeed>("normal");
  const speech = useSpeech();

  const items = mode === "place" ? SHOW_PLACES : SHOW_PHRASES;
  const current = items[index] ?? items[0];
  // 지도는 목적지를 골랐을 때만 띄웁니다(한마디에는 장소가 없으므로).
  const place = mode === "place" ? (SHOW_PLACES[index] ?? SHOW_PLACES[0]) : null;
  // 소리로 들려줄 문장: 목적지는 "기사님, ○○ 가 주세요.", 한마디는 그 문장 그대로
  const spokenText = place ? placeRequestLine(place.ko) : current.ko;

  // 크게 보기 중에는 Esc 로 닫을 수 있게 합니다.
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  return (
    <div className="grid gap-5 rounded-card border border-line bg-surface p-5 shadow-sm md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.modesLabel}>
          {MODES.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => {
                speech.stop(); // 다른 목록으로 바꾸면 읽던 소리는 멈춤
                setMode(key);
                setIndex(0); // 목록이 바뀌므로 첫 항목부터
              }}
              className={chip(mode === key)}
            >
              {t[key]}
            </button>
          ))}
        </div>
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={item.ko}>
              <button
                type="button"
                onClick={() => {
                  speech.stop();
                  setIndex(i);
                }}
                aria-pressed={i === index}
                className={`w-full rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                  i === index ? "border-primary bg-primary/5" : "border-line hover:border-primary"
                }`}
              >
                <span lang="ko" className="font-semibold">
                  {item.ko}
                </span>
                <LocalNames item={item} lang={lang} as="span" className="ml-2 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 rounded-card bg-sand p-5">
          <ShowFace item={current} lang={lang} withDriverLine={mode === "place"} size="small" />
          <SpeakControls speech={speech} text={spokenText} speed={speed} onSpeedChange={setSpeed} lang={lang} />
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="inline-flex items-center justify-center gap-2 self-start rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Maximize2 size={16} aria-hidden="true" />
            {t.bigView}
          </button>
        </div>
        {place ? (
          <GoogleMapFrame query={place.mapQuery} label={place.ko} lang={lang} />
        ) : (
          <p className="rounded-card border border-dashed border-line p-6 text-center text-sm text-muted">{t.noMap}</p>
        )}
      </div>

      {fullscreen && (
        <div role="dialog" aria-modal="true" aria-label={t.bigView} className="fixed inset-0 z-50 flex flex-col bg-surface p-6">
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label={t.close}
            className="ml-auto rounded-pill border border-line p-2 text-muted hover:border-primary"
          >
            <X size={22} />
          </button>
          <div className="flex flex-1 items-center justify-center text-center">
            <ShowFace item={current} lang={lang} withDriverLine={mode === "place"} size="large" />
          </div>
          <div className="pb-6">
            <SpeakControls speech={speech} text={spokenText} speed={speed} onSpeedChange={setSpeed} lang={lang} large />
          </div>
        </div>
      )}
    </div>
  );
}

/** 보여 줄 카드의 얼굴: 한글(가장 크게) → 소리 나는 대로 → 여행자의 언어로 된 뜻 */
function ShowFace({ item, lang, withDriverLine, size }: { item: ShowItem; lang: PageLang; withDriverLine: boolean; size: "small" | "large" }) {
  const large = size === "large";
  return (
    <div className={large ? "space-y-5" : "space-y-2"}>
      {withDriverLine && (
        <p lang="ko" className={`font-semibold text-secondary ${large ? "text-2xl md:text-3xl" : "text-sm"}`}>
          {DRIVER_LINE.ko}
        </p>
      )}
      <p lang="ko" className={`font-extrabold leading-tight break-keep ${large ? "text-5xl md:text-7xl" : "text-3xl"}`}>
        {item.ko}
      </p>
      <p className={`text-muted ${large ? "text-xl" : "text-sm"}`}>{item.roman}</p>
      <LocalNames item={item} lang={lang} className={`font-medium ${large ? "text-2xl" : "text-base"}`} />
    </div>
  );
}
