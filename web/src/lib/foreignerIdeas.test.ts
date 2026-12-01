import { describe, expect, it } from "vitest";
import {
  IDEAS,
  PAINS,
  SHOW_PHRASES,
  SHOW_PLACES,
  TIME_ACTIVITIES,
  activitiesFor,
  countByCategory,
  filterIdeas,
  type Idea,
  type TimeActivity,
} from "./foreignerIdeas";

const sample: Idea[] = [
  { id: "a", category: "language", icon: "show", title: "", problem: "", solution: "", how: [] },
  { id: "b", category: "geography", icon: "zones", title: "", problem: "", solution: "", how: [] },
  { id: "c", category: "language", icon: "menu", title: "", problem: "", solution: "", how: [] },
];

describe("filterIdeas", () => {
  it("전체를 고르면 모두 돌려준다", () => {
    expect(filterIdeas(sample, "all")).toHaveLength(3);
  });

  it("분류를 고르면 그 분류만 남긴다", () => {
    expect(filterIdeas(sample, "language").map((idea) => idea.id)).toEqual(["a", "c"]);
    expect(filterIdeas(sample, "geography").map((idea) => idea.id)).toEqual(["b"]);
  });

  it("빈 목록이면 빈 목록을 돌려준다", () => {
    expect(filterIdeas([], "language")).toEqual([]);
  });
});

describe("countByCategory", () => {
  it("분류별 개수와 전체 개수를 센다", () => {
    expect(countByCategory(sample)).toEqual({ all: 3, language: 2, geography: 1 });
  });
});

// 화면이 깨지지 않도록 내용 데이터의 기본 약속을 확인합니다.
describe("화면 내용 데이터", () => {
  it("아이디어 id 가 겹치지 않는다", () => {
    const ids = IDEAS.map((idea) => idea.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("두 갈래 모두 불편과 아이디어가 하나 이상 있다", () => {
    for (const category of ["language", "geography"] as const) {
      expect(PAINS.some((pain) => pain.category === category)).toBe(true);
      expect(IDEAS.some((idea) => idea.category === category)).toBe(true);
    }
  });

  it("보여주기 항목은 한글·소리·영어 세 줄이 모두 차 있다", () => {
    for (const item of [...SHOW_PLACES, ...SHOW_PHRASES]) {
      expect(item.ko && item.roman && item.en).toBeTruthy();
    }
  });
});

describe("activitiesFor", () => {
  const make = (id: string, period: "day" | "night", order: number): TimeActivity => ({
    id, period, order, slot: "", hours: "", ko: "", en: "", zh: "", ja: "", zht: "", zone: "", mapQuery: "", tip: "",
  });
  const list = [make("밤2", "night", 2), make("낮2", "day", 2), make("밤1", "night", 1), make("낮1", "day", 1)];

  it("고른 때(낮·밤)의 활동만 이른 순서로 돌려준다", () => {
    expect(activitiesFor(list, "day").map((a) => a.id)).toEqual(["낮1", "낮2"]);
    expect(activitiesFor(list, "night").map((a) => a.id)).toEqual(["밤1", "밤2"]);
  });

  it("원본 배열의 순서를 바꾸지 않는다", () => {
    activitiesFor(list, "day");
    expect(list.map((a) => a.id)).toEqual(["밤2", "낮2", "밤1", "낮1"]);
  });
});

describe("지도 데이터", () => {
  it("목적지와 활동은 모두 지도에서 찾을 이름이 있다", () => {
    for (const item of [...SHOW_PLACES, ...TIME_ACTIVITIES]) {
      expect(item.mapQuery.trim()).not.toBe("");
    }
  });

  it("낮과 밤 모두 활동이 있고 id 가 겹치지 않는다", () => {
    expect(activitiesFor(TIME_ACTIVITIES, "day").length).toBeGreaterThan(0);
    expect(activitiesFor(TIME_ACTIVITIES, "night").length).toBeGreaterThan(0);
    const ids = TIME_ACTIVITIES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
