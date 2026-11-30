"use client";

// 한국어 문장을 소리 내어 읽는 훅. 브라우저의 음성 기능(speechSynthesis)을 감싸서,
// 화면은 speak · stop 과 상태(speaking, supported, hasKoreanVoice)만 알면 되게 합니다.
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { SPEECH_RATE, pickKoreanVoice, type SpeechSpeed } from "@/lib/speech";

function hasSpeech(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// 음성 목록은 늦게 도착할 수 있어(voiceschanged 이벤트), 바뀔 때마다 다시 고릅니다.
function subscribeVoices(onChange: () => void) {
  if (!hasSpeech()) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", onChange);
}
// 배열은 부를 때마다 새로 만들어지므로, 비교하기 쉬운 '고른 음성 이름(문자열)'을 상태로 씁니다.
const koreanVoiceName = () => (hasSpeech() ? (pickKoreanVoice(window.speechSynthesis.getVoices())?.name ?? "") : "");
const noSubscribe = () => () => {};

export function useSpeech() {
  // 서버에서 그릴 때는 '지원 안 함'으로 두고, 브라우저에서 실제 값으로 바뀝니다.
  const supported = useSyncExternalStore(noSubscribe, hasSpeech, () => false);
  const voiceName = useSyncExternalStore(subscribeVoices, koreanVoiceName, () => "");
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    if (hasSpeech()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, speed: SpeechSpeed = "normal") => {
    if (!hasSpeech()) return;
    const synth = window.speechSynthesis;
    synth.cancel(); // 읽던 문장이 있으면 멈추고 새로 읽기
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR"; // 한국어 음성을 못 골라도 브라우저가 한국어로 읽도록
    utterance.rate = SPEECH_RATE[speed];
    const voice = synth.getVoices().find((v) => v.name === koreanVoiceName());
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  }, []);

  // 화면을 떠나면 읽던 소리를 멈춥니다.
  useEffect(() => () => {
    if (hasSpeech()) window.speechSynthesis.cancel();
  }, []);

  return { supported, hasKoreanVoice: voiceName !== "", voiceName, speaking, speak, stop };
}
