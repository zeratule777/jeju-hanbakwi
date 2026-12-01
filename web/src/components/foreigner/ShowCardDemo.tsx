"use client";

// '기사님께 보여주기' 체험. 목적지나 한마디를 고르고 '크게 보기'를 누르면 화면 가득 한글이 뜹니다.
// 목적지를 고르면 아래에 구글 지도가 함께 나와, 기사님과 위치를 눈으로도 맞출 수 있습니다.
// '소리로 듣기'를 누르면 한국어로 읽어 주고(크롬은 구글 음성), 'Google 번역에서 열기'로 번역 화면도 엽니다.
// 외국인은 읽지 못해도 휴대폰을 내밀기만 하면 되므로, 한글을 가장 크게 · 영어 · 중국어 뜻은 작게 둡니다.
import { useEffect, useState } from "react";
import { Maximize2, X } from "lucide-react";
import { chip } from "@/components/ui";
import { GoogleMapFrame } from "./GoogleMapFrame";
import { SpeakControls } from "./SpeakControls";
import { useSpeech } from "@/hooks/useSpeech";
import { placeRequestLine, type SpeechSpeed } from "@/lib/speech";
import { DRIVER_LINE, SHOW_PHRASES, SHOW_PLACES, type ShowItem } from "@/lib/foreignerIdeas";

type Mode = "place" | "phrase";
const MODE_LABEL: Record<Mode, string> = { place: "목적지 보여주기", phrase: "한마디 보여주기" };

export function ShowCardDemo() {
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
        <div className="flex flex-wrap gap-2" role="group" aria-label="보여주기 종류">
          {(Object.keys(MODE_LABEL) as Mode[]).map((key) => (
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
              {MODE_LABEL[key]}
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
                <span className="font-semibold">{item.ko}</span>
                <span lang="en" className="ml-2 text-muted">{item.en}</span>
                <span lang="zh-Hans" className="ml-2 text-muted">{item.zh}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-4 rounded-card bg-sand p-5">
          <ShowFace item={current} withDriverLine={mode === "place"} size="small" />
          <SpeakControls speech={speech} text={spokenText} speed={speed} onSpeedChange={setSpeed} />
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="inline-flex items-center justify-center gap-2 self-start rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Maximize2 size={16} aria-hidden="true" />
            크게 보기
          </button>
        </div>
        {place ? (
          <GoogleMapFrame query={place.mapQuery} label={place.ko} />
        ) : (
          <p className="rounded-card border border-dashed border-line p-6 text-center text-sm text-muted">
            한마디에는 지도가 없어요. &lsquo;목적지 보여주기&rsquo;에서 장소를 고르면 지도가 함께 나와요.
          </p>
        )}
      </div>

      {fullscreen && (
        <div role="dialog" aria-modal="true" aria-label="크게 보기" className="fixed inset-0 z-50 flex flex-col bg-surface p-6">
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="닫기"
            className="ml-auto rounded-pill border border-line p-2 text-muted hover:border-primary"
          >
            <X size={22} />
          </button>
          <div className="flex flex-1 items-center justify-center text-center">
            <ShowFace item={current} withDriverLine={mode === "place"} size="large" />
          </div>
          <div className="pb-6">
            <SpeakControls speech={speech} text={spokenText} speed={speed} onSpeedChange={setSpeed} large />
          </div>
        </div>
      )}
    </div>
  );
}

/** 보여 줄 카드의 얼굴: 한글(가장 크게) → 소리 나는 대로 → 영어 뜻 → 중국어 뜻 */
function ShowFace({ item, withDriverLine, size }: { item: ShowItem; withDriverLine: boolean; size: "small" | "large" }) {
  const large = size === "large";
  return (
    <div className={large ? "space-y-5" : "space-y-2"}>
      {withDriverLine && <p className={`font-semibold text-secondary ${large ? "text-2xl md:text-3xl" : "text-sm"}`}>{DRIVER_LINE.ko}</p>}
      <p lang="ko" className={`font-extrabold leading-tight break-keep ${large ? "text-5xl md:text-7xl" : "text-3xl"}`}>
        {item.ko}
      </p>
      <p className={`text-muted ${large ? "text-xl" : "text-sm"}`}>{item.roman}</p>
      <p lang="en" className={`font-medium ${large ? "text-2xl" : "text-base"}`}>
        {item.en}
      </p>
      <p lang="zh-Hans" className={`font-medium ${large ? "text-2xl" : "text-base"}`}>
        {item.zh}
      </p>
    </div>
  );
}
