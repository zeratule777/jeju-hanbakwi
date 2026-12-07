// 관리자 AI 도우미의 계산: 적용 요청 · 칸 이름 · 값 표시 · 확인 필요 칸 · 오류 말.
import { describe, expect, it } from "vitest";
import { aiErrorText, applyRequest, checkFields, fieldLabel, showValue, type AiProposal } from "./adminAi";

const base: AiProposal = { op: "update", target: 3, name: "만장굴", fields: {}, before: null, reason: "" };

describe("관리자 AI 도우미", () => {
  it("추가는 POST, 고치기 · 숨김 · 되돌리기는 그 곳의 PATCH", () => {
    expect(applyRequest({ ...base, op: "add", target: null })).toEqual({ method: "POST" });
    expect(applyRequest({ ...base, op: "hide", target: 7 })).toEqual({ method: "PATCH", id: 7 });
    expect(applyRequest(base)).toEqual({ method: "PATCH", id: 3 });
  });

  it("칸 이름은 관리자 화면의 한국어 이름으로(모르면 그대로)", () => {
    expect(fieldLabel("spots", "one_liner")).toBe("한 줄 소개");
    expect(fieldLabel("foreigner-spots", "tip_ko")).toBe("여행자에게 한마디(한국어)");
    expect(fieldLabel("spots", "hidden")).toBe("숨김");
    expect(fieldLabel("spots", "mystery")).toBe("mystery");
  });

  it("값 표시", () => {
    expect(showValue(true)).toBe("예");
    expect(showValue(["숲", "오름"])).toBe("숲, 오름");
    expect(showValue(null)).toBe("(비어 있음)");
    expect(showValue(33.5)).toBe("33.5");
  });

  it("주소 · 좌표 · 소개 글처럼 AI 가 쓴 사실 정보만 '확인 필요'", () => {
    const p = { ...base, op: "add" as const, fields: { title: "비자림", address: "구좌읍", lat: 33.49, one_liner: "숲" } };
    expect(checkFields("spots", p)).toEqual(["주소", "위도"]);
    expect(checkFields("spots", { ...base, fields: { one_liner: "새 글" } })).toEqual([]);
  });

  it("오류 말: 키 없음 503 · AI 실패 502 · 끊김, 나머지는 관리자 공통", () => {
    expect(aiErrorText(503)).toContain("AI 키");
    expect(aiErrorText(502)).toContain("AI 가 답하지 못했어요");
    expect(aiErrorText(null)).toContain("끊겼어요");
    expect(aiErrorText(403)).toBe("관리자만 쓸 수 있어요.");
  });
});
