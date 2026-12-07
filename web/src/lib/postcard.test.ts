import { describe, expect, it } from "vitest";
import { POSTCARD_FLIP_MS, postmarkText, postmarkTilt } from "./postcard";

describe("엽서 뒤집기", () => {
  it("뒤집기는 1초보다 짧다(눌렀는데 답답하지 않게)", () => {
    expect(POSTCARD_FLIP_MS).toBeGreaterThan(0);
    expect(POSTCARD_FLIP_MS).toBeLessThan(1000);
  });

  it("소인은 로마자 첫 낱말을 대문자로", () => {
    expect(postmarkText("Seongsan Ilchulbong")).toBe("SEONGSAN");
    expect(postmarkText("  Udo ")).toBe("UDO");
  });

  it("소인 글씨는 10자를 넘지 않는다", () => {
    expect(postmarkText("Cheonjiyeonpokpo Falls")).toHaveLength(10);
  });

  it("이름이 비어 있어도 죽지 않는다", () => {
    expect(postmarkText("")).toBe("");
  });

  it("소인 기울기는 -12 ~ 12도이고, 같은 명소는 늘 같은 각도", () => {
    for (const slug of ["seongsan", "udo", "hallasan", "a", ""]) {
      const tilt = postmarkTilt(slug);
      expect(tilt).toBeGreaterThanOrEqual(-12);
      expect(tilt).toBeLessThanOrEqual(12);
      expect(postmarkTilt(slug)).toBe(tilt);
    }
    expect(postmarkTilt("seongsan")).not.toBe(postmarkTilt("udo"));
  });
});
