import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOREIGNER_SPOTS, photoCredit, rainyDaySpots, spotsInZone } from "./foreignerSpots";

describe("FOREIGNER_SPOTS 샘플 데이터", () => {
  it("약 20곳이 있다", () => {
    expect(FOREIGNER_SPOTS).toHaveLength(20);
  });

  it("id 가 겹치지 않는다", () => {
    const ids = FOREIGNER_SPOTS.map((spot) => spot.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("좌표가 모두 제주도 안에 있다", () => {
    for (const spot of FOREIGNER_SPOTS) {
      expect(spot.lat, spot.id).toBeGreaterThan(33.1);
      expect(spot.lat, spot.id).toBeLessThan(33.6);
      expect(spot.lng, spot.id).toBeGreaterThan(126.1);
      expect(spot.lng, spot.id).toBeLessThan(127.0);
    }
  });

  it("세 가지 이름(한글 · 소리 · 영어)과 소개가 비어 있지 않다", () => {
    for (const spot of FOREIGNER_SPOTS) {
      expect([spot.ko, spot.roman, spot.en, spot.blurbEn, spot.tipKo].every((text) => text.trim().length > 0), spot.id).toBe(true);
    }
  });

  it("사진은 저작권 걱정 없는 것(CC0 · 퍼블릭 도메인)만 쓰고, 파일이 실제로 있다", () => {
    for (const { id, photo } of FOREIGNER_SPOTS) {
      expect(["CC0", "Public domain"], id).toContain(photo.license);
      expect(photo.sourceUrl, id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(existsSync(join(process.cwd(), "public", photo.src)), photo.src).toBe(true);
    }
  });

  it("네 권역 모두에 명소가 있다", () => {
    for (const zone of ["jeju", "seogwipo", "east", "west"] as const) {
      expect(spotsInZone(FOREIGNER_SPOTS, zone).length, zone).toBeGreaterThan(0);
    }
  });
});

describe("고르기 함수", () => {
  it("spotsInZone 은 그 권역만 남긴다", () => {
    expect(spotsInZone(FOREIGNER_SPOTS, "west").every((spot) => spot.zone === "west")).toBe(true);
  });

  it("rainyDaySpots 는 실내만 남긴다", () => {
    const rainy = rainyDaySpots(FOREIGNER_SPOTS);
    expect(rainy.length).toBeGreaterThan(0);
    expect(rainy.every((spot) => spot.indoor)).toBe(true);
  });

  it("photoCredit 은 '저작자 · 라이선스' 한 줄", () => {
    expect(photoCredit({ src: "/a.jpg", author: "홍길동", license: "CC0", sourceUrl: "" })).toBe("홍길동 · CC0");
  });
});
