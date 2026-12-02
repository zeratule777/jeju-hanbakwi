import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOREIGNER_SPOTS, PREVIEW_COUNT, areaToZone, countByArea, countsByZone, filterByArea, mapPins, photoCredit, rainyDaySpots, sampleAsDto, spotsInZone, stayLabel, visibleSpots, zoneToArea } from "./foreignerSpots";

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

describe("사진 카드 계산", () => {
  const dtos = sampleAsDto(FOREIGNER_SPOTS);

  it("sampleAsDto 는 20곳을 서버 응답 모양(한글 권역 · 사진 출처)으로 바꾼다", () => {
    expect(dtos).toHaveLength(20);
    expect(dtos[0]).toMatchObject({ id: 1, slug: "seongsan", area: "동부", image_url: "/foreigner-spots/seongsan.jpg", image_credit: "Bernard Gagnon · CC0" });
  });

  it("filterByArea 는 고른 권역만, '전체'는 모두", () => {
    expect(filterByArea(dtos, "전체")).toHaveLength(20);
    expect(filterByArea(dtos, "서부").every((spot) => spot.area === "서부")).toBe(true);
  });

  it("countByArea 는 권역 개수를 더하면 전체와 같다", () => {
    const counts = countByArea(dtos);
    expect(counts["전체"]).toBe(20);
    expect(counts["제주시"] + counts["서귀포시"] + counts["동부"] + counts["서부"]).toBe(20);
    expect(countByArea([])).toEqual({ 전체: 0, 제주시: 0, 서귀포시: 0, 동부: 0, 서부: 0 });
  });

  it("stayLabel 은 시간·분으로 읽기 쉽게", () => {
    expect(stayLabel(40)).toBe("약 40분");
    expect(stayLabel(90)).toBe("약 1시간 30분");
    expect(stayLabel(120)).toBe("약 2시간");
  });
});

describe("권역 그림 + 명소 타일 합친 칸", () => {
  it("그림의 권역 id 와 칩 이름이 서로 오간다(고르지 않음 = 전체)", () => {
    expect(zoneToArea(null)).toBe("전체");
    expect(zoneToArea("east")).toBe("동부");
    expect(areaToZone("서귀포시")).toBe("seogwipo");
    expect(areaToZone("전체")).toBeNull();
    for (const id of ["jeju", "seogwipo", "east", "west"] as const) expect(areaToZone(zoneToArea(id))).toBe(id);
  });

  it("20곳이 모두 네 권역 가운데 하나에 들어간다(권역 그림에서 빠지는 명소가 없다)", () => {
    const counts = countByArea(sampleAsDto(FOREIGNER_SPOTS));
    expect(counts["제주시"] + counts["서귀포시"] + counts["동부"] + counts["서부"]).toBe(20);
  });

  it("'전체'는 처음 몇 곳만, '더 보기'를 누르면 모두", () => {
    const all = sampleAsDto(FOREIGNER_SPOTS);
    expect(visibleSpots(all, "전체", false)).toEqual({ shown: all.slice(0, PREVIEW_COUNT), hidden: 20 - PREVIEW_COUNT });
    expect(visibleSpots(all, "전체", true)).toEqual({ shown: all, hidden: 0 });
  });

  it("권역 하나를 고르면 접지 않고 모두 보여 준다", () => {
    const east = filterByArea(sampleAsDto(FOREIGNER_SPOTS), "동부");
    expect(visibleSpots(east, "동부", false)).toEqual({ shown: east, hidden: 0 });
  });
});

describe("권역 그림의 핀 · 곳 수", () => {
  it("핀: 위치 · 권역을 아는 명소만, 권역 id 로", () => {
    const dtos = sampleAsDto(FOREIGNER_SPOTS);
    expect(mapPins(dtos)).toHaveLength(20);
    expect(mapPins(dtos).find((pin) => pin.key === "udo")).toMatchObject({ zone: "east", lat: 33.5064 });
    const broken = [{ ...dtos[0], lat: null }, { ...dtos[1], area: "모름" }];
    expect(mapPins(broken)).toEqual([]);
  });

  it("곳 수: 칩 이름별 개수를 권역 id 별로 (제주시 5 · 서귀포 5 · 동부 7 · 서부 3)", () => {
    expect(countsByZone(countByArea(sampleAsDto(FOREIGNER_SPOTS)))).toEqual({ jeju: 5, seogwipo: 5, east: 7, west: 3 });
  });
});
