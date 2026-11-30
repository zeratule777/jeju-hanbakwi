import { describe, expect, it } from "vitest";
import { SPEECH_RATE, googleTranslateUrl, pickKoreanVoice, placeRequestLine } from "./speech";

describe("pickKoreanVoice", () => {
  it("한국어 음성 가운데 구글 음성을 먼저 고른다", () => {
    const voices = [
      { name: "Microsoft Heami", lang: "ko-KR" },
      { name: "Google US English", lang: "en-US" },
      { name: "Google 한국의", lang: "ko-KR" },
    ];
    expect(pickKoreanVoice(voices)?.name).toBe("Google 한국의");
  });

  it("구글 음성이 없으면 다른 한국어 음성을 고른다 (ko_KR 표기도 인식)", () => {
    expect(pickKoreanVoice([{ name: "Yuna", lang: "ko_KR" }])?.name).toBe("Yuna");
  });

  it("한국어 음성이 없으면 null", () => {
    expect(pickKoreanVoice([{ name: "Google US English", lang: "en-US" }])).toBeNull();
    expect(pickKoreanVoice([])).toBeNull();
  });
});

describe("googleTranslateUrl", () => {
  it("한국어 → 영어 번역 주소에 문장을 담는다", () => {
    const url = new URL(googleTranslateUrl("카드 돼요?"));
    expect(url.origin).toBe("https://translate.google.com");
    expect(url.searchParams.get("sl")).toBe("ko");
    expect(url.searchParams.get("tl")).toBe("en");
    expect(url.searchParams.get("text")).toBe("카드 돼요?");
  });

  it("번역할 언어를 바꿀 수 있다", () => {
    expect(new URL(googleTranslateUrl("도와주세요.", "ko", "ja")).searchParams.get("tl")).toBe("ja");
  });
});

describe("placeRequestLine", () => {
  it("목적지 이름을 넣은 부탁 문장을 만든다", () => {
    expect(placeRequestLine("성산일출봉")).toBe("기사님, 성산일출봉 가 주세요.");
  });
});

describe("SPEECH_RATE", () => {
  it("천천히는 보통보다 느리다", () => {
    expect(SPEECH_RATE.slow).toBeLessThan(SPEECH_RATE.normal);
  });
});
