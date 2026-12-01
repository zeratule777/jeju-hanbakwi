// 중국어(간체) 번역이 화면의 모든 '번역 파트'에 빠짐없이 들어갔는지 확인합니다.
// 번역 내용이 맞는지는 사람이 봐야 하지만, 빈 칸 · 복사 실수(영어나 한글을 그대로 넣음)는 여기서 잡습니다.
import { describe, expect, it } from "vitest";
import { DRIVER_LINE, SHOW_PHRASES, SHOW_PLACES, TIME_ACTIVITIES } from "./foreignerIdeas";
import { FOREIGNER_SPOTS, sampleAsDto } from "./foreignerSpots";
import { googleMapEmbedUrl } from "./googleMap";
import { HERO_SLIDES } from "./heroSlides";
import { ZONES } from "./jejuZones";
import { googleTranslateUrl } from "./speech";

const HAN = /\p{Script=Han}/u; // 한자(중국어 글자)
const HANGUL = /\p{Script=Hangul}/u;

function expectChinese(label: string, text: string) {
  expect(text, `${label} 의 중국어가 비어 있음`).toBeTruthy();
  expect(HAN.test(text), `${label}: "${text}" 에 한자가 없음`).toBe(true);
  expect(HANGUL.test(text), `${label}: "${text}" 에 한글이 섞임`).toBe(false);
}

describe("중국어 번역이 빠짐없이 있다", () => {
  it("명소 사진 카드 20곳 — 이름과 한 줄 소개", () => {
    for (const spot of FOREIGNER_SPOTS) {
      expectChinese(`${spot.id} 이름`, spot.zh);
      expectChinese(`${spot.id} 소개`, spot.blurbZh);
    }
  });

  it("네 권역과 권역별 추천 명소", () => {
    for (const zone of ZONES) {
      expectChinese(zone.name, zone.zh);
      for (const spot of zone.spots) expectChinese(spot.ko, spot.zh);
    }
  });

  it("첫머리 큰 사진 · 보여 주는 카드 · 시간대별 즐길 거리", () => {
    for (const slide of HERO_SLIDES) expectChinese(slide.ko, slide.zh);
    for (const item of [...SHOW_PLACES, ...SHOW_PHRASES, DRIVER_LINE]) expectChinese(item.ko, item.zh);
    for (const activity of TIME_ACTIVITIES) expectChinese(activity.ko, activity.zh);
  });

  it("서버가 꺼졌을 때 쓰는 내장 샘플에도 중국어가 실린다", () => {
    const [first] = sampleAsDto(FOREIGNER_SPOTS);
    expect(first.zh).toBe(FOREIGNER_SPOTS[0].zh);
    expect(first.blurb_zh).toBe(FOREIGNER_SPOTS[0].blurbZh);
  });
});

describe("중국어로 여는 주소", () => {
  it("지도 글자를 중국어(간체)로", () => {
    expect(new URL(googleMapEmbedUrl("성산일출봉", "zh-CN")).searchParams.get("hl")).toBe("zh-CN");
  });

  it("Google 번역을 한국어 → 중국어(간체)로", () => {
    const url = new URL(googleTranslateUrl("카드 돼요?", "ko", "zh-CN"));
    expect(url.searchParams.get("sl")).toBe("ko");
    expect(url.searchParams.get("tl")).toBe("zh-CN");
  });
});
