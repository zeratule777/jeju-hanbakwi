"use client";

// 한마디 카드 아래의 '듣기' 줄: 듣기/멈추기 · 천천히 · Google 번역(영어 · 중국어)에서 열기 + 음성 상태 안내.
// 소리 내는 일은 useSpeech 훅이 하고, 이 파일은 버튼만 그립니다.
import { ExternalLink, Square, Volume2 } from "lucide-react";
import { chip } from "@/components/ui";
import { googleTranslateUrl, type SpeechSpeed } from "@/lib/speech";
import type { useSpeech } from "@/hooks/useSpeech";

type Speech = ReturnType<typeof useSpeech>;

export function SpeakControls({
  speech,
  text,
  speed,
  onSpeedChange,
  large = false,
}: {
  speech: Speech;
  text: string;
  speed: SpeechSpeed;
  onSpeedChange: (speed: SpeechSpeed) => void;
  large?: boolean;
}) {
  const { supported, hasKoreanVoice, voiceName, speaking, speak, stop } = speech;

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
            {speaking ? "멈추기" : "소리로 듣기"}
          </button>
        )}
        {supported && (
          <button
            type="button"
            aria-pressed={speed === "slow"}
            onClick={() => onSpeedChange(speed === "slow" ? "normal" : "slow")}
            className={`${chip(speed === "slow")} ${large ? "" : "!px-3 !py-1.5 text-xs"}`}
          >
            천천히
          </button>
        )}
        <a
          href={googleTranslateUrl(text)}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 font-semibold text-secondary hover:underline ${large ? "text-base" : "text-xs"}`}
        >
          Google 번역에서 열기
          <ExternalLink size={13} aria-hidden="true" />
        </a>
        <a
          href={googleTranslateUrl(text, "ko", "zh-CN")}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 font-semibold text-secondary hover:underline ${large ? "text-base" : "text-xs"}`}
        >
          중국어로 번역 (中文)
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      <p className="text-xs text-muted" aria-live="polite">
        {!supported
          ? "이 브라우저는 소리 내어 읽기를 지원하지 않아요. 'Google 번역에서 열기'로 들어 보세요."
          : hasKoreanVoice
            ? `음성: ${voiceName}`
            : "이 기기에서 한국어 음성을 찾지 못해 기본 음성으로 읽어요. 어색하면 Google 번역에서 들어 보세요."}
      </p>
    </div>
  );
}
