import { describe, expect, it } from "vitest";
import { findSpots, getSpot, pageNumbers, SPOT_PAGE_SIZE, SPOTS } from "./spots";

describe("findSpots", () => {
  it("조건이 없으면 전부 돌려준다", () => {
    expect(findSpots()).toHaveLength(SPOTS.length);
  });
  it("검색어는 이름이나 한 줄 소개에서 찾는다", () => {
    expect(findSpots({ q: "폭포" }).map((s) => s.title)).toEqual(["천지연폭포"]);
  });
  it("테마는 태그에서 찾는다", () => {
    const sea = findSpots({ theme: "바다" });
    expect(sea.length).toBeGreaterThan(1);
    expect(sea.every((s) => s.theme_tags.includes("바다"))).toBe(true);
  });
  it("검색어와 테마를 함께 쓰면 둘 다 맞는 것만 남고, 없으면 빈 목록", () => {
    expect(findSpots({ q: "일출", theme: "바다" }).map((s) => s.title)).toEqual(["성산일출봉"]);
    expect(findSpots({ q: "없는이름" })).toEqual([]);
  });
});

describe("getSpot", () => {
  it("id 로 하나를 찾는다", () => {
    expect(getSpot("1")?.title).toBe("성산일출봉");
  });
  it("없는 id 나 숫자가 아닌 id 는 undefined", () => {
    expect(getSpot("9999")).toBeUndefined();
    expect(getSpot("abc")).toBeUndefined();
  });
});

describe("findSpots — 서버에서 받은 목록", () => {
  it("넘겨준 목록에서 거르고, 내장 샘플은 쓰지 않는다", () => {
    const fromServer = [
      { ...SPOTS[0], id: 101, title: "아부오름", one_liner: "둥근 분화구", theme_tags: ["오름"] },
      { ...SPOTS[0], id: 102, title: "빛의 벙커", one_liner: "실내 전시", theme_tags: ["박물관"] },
    ];
    expect(findSpots({}, fromServer).map((s) => s.id)).toEqual([101, 102]);
    expect(findSpots({ theme: "오름" }, fromServer).map((s) => s.title)).toEqual(["아부오름"]);
    expect(findSpots({ q: "성산" }, fromServer)).toEqual([]); // 샘플에 있는 이름이어도 목록에 없으면 없음
    expect(findSpots({}, [])).toEqual([]);
  });
});

describe("pageNumbers — 나눠 받을 쪽 번호", () => {
  it("전체 수를 한 번에 받는 수로 나눠 올림한다", () => {
    expect(pageNumbers(68, SPOT_PAGE_SIZE)).toEqual([1, 2]);
    expect(pageNumbers(50, 50)).toEqual([1]);
    expect(pageNumbers(51, 50)).toEqual([1, 2]);
  });

  it("0곳이어도 첫 쪽은 부른다", () => {
    expect(pageNumbers(0, 50)).toEqual([1]);
  });
});
