// 한마디를 소리 내어 읽고(구글 음성), 구글 번역에서 여는 데 쓰는 순수 함수.
// 키가 필요한 번역·음성 API 를 부르지 않습니다. 읽기는 브라우저에 들어 있는 음성 기능(Web Speech API)이 하고,
// 크롬에서는 그 음성이 'Google 한국의' 같은 구글 음성입니다.

/** 음성 목록에서 필요한 두 값만 씁니다(테스트에서 가짜 음성을 넣기 쉽게). */
export type VoiceLike = { name: string; lang: string };

/** 한국어 음성을 고릅니다. 구글 음성을 먼저, 없으면 아무 한국어 음성, 그것도 없으면 null. */
export function pickKoreanVoice<T extends VoiceLike>(voices: T[]): T | null {
  const korean = voices.filter((voice) => voice.lang.toLowerCase().replace("_", "-").startsWith("ko"));
  return korean.find((voice) => voice.name.includes("Google")) ?? korean[0] ?? null;
}

/** 읽는 빠르기: 보통 · 천천히 (처음 듣는 외국어는 천천히가 알아듣기 쉬움) */
export type SpeechSpeed = "normal" | "slow";
export const SPEECH_RATE: Record<SpeechSpeed, number> = { normal: 1, slow: 0.7 };

/** 목적지를 기사님께 들려줄 때 읽는 문장. 조사(으로/로) 없이도 자연스러운 말투를 씁니다. */
export function placeRequestLine(placeName: string): string {
  return `기사님, ${placeName} 가 주세요.`;
}

/** 구글 번역 웹에서 문장을 여는 주소. 그 화면의 스피커 버튼으로도 들을 수 있습니다. */
export function googleTranslateUrl(text: string, from = "ko", to = "en"): string {
  const params = new URLSearchParams({ sl: from, tl: to, text, op: "translate" });
  return `https://translate.google.com/?${params.toString()}`;
}
