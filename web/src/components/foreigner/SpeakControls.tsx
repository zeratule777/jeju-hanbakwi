"use client";

// 한마디 카드 아래의 '듣기' 줄: 듣기/멈추기 · 천천히 · Google 번역에서 열기 + 음성 상태 안내.
// 소리 내는 일은 useSpeech 훅이 하고, 이 파일은 버튼만 그립니다. 읽는 문장은 언제나 한국어(기사님께 들려줄 말)입니다.
import { ExternalLink, Square, Volume2 } from "lucide-react";
import { chip } from "@/components/ui";
import { googleTranslateUrl, type SpeechSpeed } from "@/lib/speech";
import { messagesFor } from "@/lib/i18n/messages";
import type { PageLang } from "@/lib/i18n/lang";
import type { useSpeech } from "@/hooks/useSpeech";

type Speech = ReturnType<typeof useSpeech>;

export function SpeakControls({
  speech,
  text,
  speed,
  onSpeedChange,
  lang,
  large = false,
}: {
  speech: Speech;
  text: string;
  speed: SpeechSpeed;
  onSpeedChange: (speed: SpeechSpeed) => void;
  lang: PageLang;
  large?: boolean;
}) {
  const { supported, hasKoreanVoice, voiceName, speaking, speak, stop } = speech;
  const t = messagesFor(lang).speak;

  return (
    <div className={`space-y-2 ${large ? "flex flex-col items-center" : ""}`}>
      <div className={`flex flex-wrap items-center gap-2 ${large ? "justify-center" : ""}`}>
        {supported && (
          <button
            type="button"
            onClick={() => (speaking ? stop() : speak(text, speed))}
            className={`inline-flex items-center gap-2 rounded-pill bg-secondary font-semibold text-white hover:opacity-90 ${
              large ? "px-7 py-3.5 text-lg" : "px-4 py-2 text-sm"
            }`}
          >
            {speaking ? <Square size={large ? 20 : 16} aria-hidden="true" /> : <Volume2 size={large ? 22 : 16} aria-hidden="true" />}
            {speaking ? t.stop : t.listen}
          </button>
        )}
        {supported && (
          <button
            type="button"
            aria-pressed={speed === "slow"}
            onClick={() => onSpeedChange(speed === "slow" ? "normal" : "slow")}
            className={`${chip(speed === "slow")} ${large ? "" : "!px-3 !py-1.5 text-xs"}`}
          >
            {t.slow}
          </button>
        )}
        {t.translate.map((link) => (
          <a
            key={link.to}
            href={googleTranslateUrl(text, "ko", link.to)}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 font-semibold text-secondary hover:underline ${large ? "text-base" : "text-xs"}`}
          >
            {link.label}
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        ))}
      </div>
      <p className="text-xs text-muted" aria-live="polite">
        {!supported ? t.unsupported : hasKoreanVoice ? t.voice(voiceName ?? "") : t.noKoreanVoice}
      </p>
    </div>
  );
}
