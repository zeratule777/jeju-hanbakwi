// 관리자 AI 도우미의 계산: 수정안을 사람이 읽을 말로, [적용]을 누르면 보낼 요청으로 바꿉니다. (docs/api.md 의 /admin/ai)
// AI 는 수정안만 만들고, 저장은 기존 POST · PATCH /admin 주소로 합니다.
import { adminErrorText, fieldsOf, type AdminKind } from "./admin";

export type AiOp = "add" | "update" | "hide" | "restore";

export type AiProposal = {
  op: AiOp;
  target: number | null;
  name: string;
  fields: Record<string, unknown>;
  before: Record<string, unknown> | null;
  reason: string;
};

export type AiResult = { summary: string; proposals: AiProposal[]; dropped: string[] };

export const OP_LABELS: Record<AiOp, string> = { add: "추가", update: "고치기", hide: "숨김", restore: "되돌리기" };

// AI 가 쓴 사실 정보라 틀릴 수 있는 칸. 화면이 "확인 필요"로 표시합니다.
const FACT_FIELDS = ["address", "lat", "lng", "overview", "blurb_en", "blurb_zh", "blurb_zht", "blurb_ja", "tip_ko", "free", "stay_minutes", "english_sign"];

/** [적용]을 누르면 보낼 요청. 추가는 POST, 나머지는 그 곳의 PATCH. */
export function applyRequest(p: AiProposal): { method: "POST" } | { method: "PATCH"; id: number } {
  return p.op === "add" || p.target === null ? { method: "POST" } : { method: "PATCH", id: p.target };
}

/** 칸 이름(영어 key)을 관리자 화면의 한국어 이름으로. 모르는 칸은 key 그대로. */
export function fieldLabel(kind: AdminKind, key: string): string {
  if (key === "hidden") return "숨김";
  return fieldsOf(kind).find((f) => f.key === key)?.label ?? key;
}

/** 값 하나를 짧은 글로. */
export function showValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "(비어 있음)";
  if (typeof value === "boolean") return value ? "예" : "아니요";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "(없음)";
  return String(value);
}

/** 수정안에서 사람이 꼭 확인할 칸(AI 가 쓴 사실 정보)의 한국어 이름들. */
export function checkFields(kind: AdminKind, p: AiProposal): string[] {
  return Object.keys(p.fields)
    .filter((key) => FACT_FIELDS.includes(key))
    .map((key) => fieldLabel(kind, key));
}

/** AI 도우미 오류를 관리자에게 보일 말로. 503 · 502 · 연결 안 됨은 AI 에 맞는 말로, 나머지는 관리자 화면 공통. */
export function aiErrorText(status: number | null, detail?: unknown): string {
  if (status === 503) return "서버에 AI 키가 없어 AI 도우미를 쓸 수 없어요.";
  if (status === 502) return "AI 가 답하지 못했어요. 잠시 뒤 다시 해 주세요.";
  if (status === null) return "AI 답을 기다리다 끊겼어요. 지시를 짧게 나눠 다시 해 주세요.";
  return adminErrorText(status, detail);
}
