import { describe, expect, it } from "vitest";
import { galleryItems, stepIndex } from "./spotGallery";

const base = {
  image_url: "/foreigner-spots/seongsan.jpg",
  image_credit: "Bernard Gagnon · CC0",
  image_source_url: "https://commons.wikimedia.org/a",
  gallery: [
    { image_url: "https://api.example.com/gallery/seongsan-1.jpg", image_credit: "한국관광공사 · 공공누리 제3유형 · TourAPI", image_source_url: "https://tong.visitkorea.or.kr/1.jpg" },
    { image_url: "https://api.example.com/gallery/seongsan-2.jpg", image_credit: "한국관광공사 · 공공누리 제1유형 · TourAPI", image_source_url: null },
  ],
};

describe("galleryItems", () => {
  it("대표 사진이 맨 앞, 그다음 갤러리 사진이 순서대로", () => {
    const items = galleryItems(base);
    expect(items.map((item) => item.src)).toEqual([
      "/foreigner-spots/seongsan.jpg",
      "https://api.example.com/gallery/seongsan-1.jpg",
      "https://api.example.com/gallery/seongsan-2.jpg",
    ]);
    // 사진마다 자기 출처를 들고 있습니다(제3유형은 출처 표시가 의무).
    expect(items[1].credit).toBe("한국관광공사 · 공공누리 제3유형 · TourAPI");
    expect(items[2].sourceUrl).toBeNull();
  });

  it("대표 사진이 없으면 갤러리만, 갤러리가 없으면(서버 꺼짐 · 내장 샘플) 대표 사진만", () => {
    expect(galleryItems({ ...base, image_url: null }).map((item) => item.src)).toHaveLength(2);
    expect(galleryItems({ ...base, gallery: [] })).toHaveLength(1);
    expect(galleryItems({ ...base, image_url: null, gallery: [] })).toEqual([]);
  });

  it("주소가 빈 사진은 뺀다", () => {
    const items = galleryItems({ ...base, gallery: [{ image_url: "", image_credit: "", image_source_url: null }] });
    expect(items).toHaveLength(1);
  });
});

describe("stepIndex", () => {
  it("앞뒤로 한 장씩, 끝에서는 멈춘다", () => {
    expect(stepIndex(0, 1, 3)).toBe(1);
    expect(stepIndex(2, 1, 3)).toBe(2);
    expect(stepIndex(0, -1, 3)).toBe(0);
    expect(stepIndex(1, -1, 3)).toBe(0);
  });

  it("사진이 없으면 0", () => {
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});
