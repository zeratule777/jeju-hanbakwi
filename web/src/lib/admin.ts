// 관리자 화면의 계산(순수 함수)과 자료 모양. (docs/api.md 의 /admin)
// 화면(components/admin)은 칸 목록(SPOT_FIELDS · FOREIGNER_FIELDS)만 보고 입력 칸을 그립니다.
// 그래서 칸을 하나 더할 때는 이 파일의 목록에 한 줄만 더하면 됩니다.
import { THEMES } from "./spots";
import type { ForeignerSpotDto, Spot } from "./types";

export type AdminKind = "spots" | "foreigner-spots";

export type AdminSpot = Spot & { hidden: boolean; source: string };
export type AdminForeignerSpot = Omit<ForeignerSpotDto, "gallery"> & { hidden: boolean };
export type AdminUser = { id: string; email: string | null; suspended: boolean; created_at: string; chat_count: number };
/** 관리자 목록 응답(커서 방식). next_cursor 가 null 이면 끝 — '더 보기' 단추를 숨깁니다. */
export type AdminPage<T> = { items: T[]; next_cursor: number | null };
export type Me = { id: string; email: string | null; is_admin: boolean; suspended: boolean };

/** 서버(constants.py · services/admin.py)와 같은 선택지. 다르면 서버가 422 로 막습니다. */
export const AREAS = ["제주시", "서귀포시", "동부", "서부"];
export const CATEGORIES = ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"];
export const FOREIGNER_KINDS = ["바다", "오름·산", "폭포", "숲", "시장", "역사", "문화", "걷기"];

export const ADMIN_PAGE_SIZE = 20;

// ---------------------------------------------------------------- 입력 칸

export type FieldType = "text" | "textarea" | "select" | "bool" | "number" | "tags";

export type FieldDef = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  /** 추가할 때만 쓰는 칸(slug 처럼 주소에 쓰여 바꾸면 안 되는 것) */
  createOnly?: boolean;
  /** 비우면 보내지 않는 칸. 서버가 빈 글자를 받지 않는 숫자 · 사진 경로에 씁니다. */
  omitEmpty?: boolean;
  hint?: string;
};

export const SPOT_FIELDS: FieldDef[] = [
  { key: "title", label: "이름", type: "text", required: true },
  { key: "category", label: "분류", type: "select", required: true, options: CATEGORIES },
  { key: "area", label: "지역", type: "select", required: true, options: AREAS },
  { key: "one_liner", label: "한 줄 소개", type: "text" },
  { key: "address", label: "주소", type: "text" },
  { key: "overview", label: "소개 글", type: "textarea" },
  { key: "theme_tags", label: "테마(5개까지)", type: "tags", options: THEMES },
  { key: "indoor", label: "실내", type: "bool" },
  { key: "lat", label: "위도", type: "number", omitEmpty: true, hint: "32.5~34.5" },
  { key: "lng", label: "경도", type: "number", omitEmpty: true, hint: "125.5~127.5" },
  { key: "image_url", label: "사진 주소", type: "text", omitEmpty: true, hint: "https://… 또는 /photos/이름.jpg" },
  { key: "image_credit", label: "사진 출처", type: "text" },
  { key: "image_source_url", label: "사진 원본 주소", type: "text", hint: "https://…" },
];

export const FOREIGNER_FIELDS: FieldDef[] = [
  { key: "slug", label: "slug(주소 이름)", type: "text", required: true, createOnly: true, hint: "영문 소문자 · 숫자 · -" },
  { key: "ko", label: "한글 이름", type: "text", required: true },
  { key: "roman", label: "소리 나는 대로", type: "text", required: true },
  { key: "en", label: "영어 이름", type: "text", required: true },
  { key: "zh", label: "중국어(간체) 이름", type: "text" },
  { key: "zht", label: "중국어(번체) 이름", type: "text" },
  { key: "ja", label: "일본어 이름", type: "text" },
  { key: "area", label: "권역", type: "select", required: true, options: AREAS },
  { key: "kind", label: "종류", type: "select", required: true, options: FOREIGNER_KINDS },
  { key: "address", label: "주소", type: "text" },
  { key: "map_query", label: "지도 검색어", type: "text", hint: "비우면 한글 이름" },
  { key: "blurb_en", label: "영어 소개", type: "textarea" },
  { key: "blurb_zh", label: "중국어(간체) 소개", type: "textarea" },
  { key: "blurb_zht", label: "중국어(번체) 소개", type: "textarea" },
  { key: "blurb_ja", label: "일본어 소개", type: "textarea" },
  { key: "tip_ko", label: "여행자에게 한마디(한국어)", type: "textarea" },
  { key: "free", label: "입장료 없음", type: "bool" },
  { key: "indoor", label: "실내", type: "bool" },
  { key: "english_sign", label: "영어 안내판", type: "bool" },
  { key: "stay_minutes", label: "둘러보는 시간(분)", type: "number", omitEmpty: true, hint: "10~600" },
  { key: "lat", label: "위도", type: "number", omitEmpty: true, hint: "32.5~34.5" },
  { key: "lng", label: "경도", type: "number", omitEmpty: true, hint: "125.5~127.5" },
  { key: "image_url", label: "사진 경로", type: "text", omitEmpty: true, hint: "/foreigner-spots/이름.jpg 또는 https://…" },
  { key: "image_credit", label: "사진 출처", type: "text" },
  { key: "image_source_url", label: "사진 원본 주소", type: "text", hint: "https://…" },
];

export function fieldsOf(kind: AdminKind): FieldDef[] {
  return kind === "spots" ? SPOT_FIELDS : FOREIGNER_FIELDS;
}

/** 입력 중인 값. 글 칸은 문자열, 켜고 끄는 칸은 true/false, 테마는 목록. */
export type Draft = Record<string, string | boolean | string[]>;

/** 서버에서 받은 한 줄(없으면 새로 추가)을 입력 칸 값으로 바꿉니다. null · 숫자는 글자로. */
export function toDraft(fields: FieldDef[], row?: Record<string, unknown> | null): Draft {
  const draft: Draft = {};
  for (const field of fields) {
    const value = row?.[field.key];
    if (field.type === "bool") draft[field.key] = value === true;
    else if (field.type === "tags") draft[field.key] = Array.isArray(value) ? value.map(String) : [];
    else draft[field.key] = value === null || value === undefined ? "" : String(value);
  }
  return draft;
}

/** 입력 칸 하나를 서버로 보낼 값으로. undefined 면 보내지 않습니다. */
function sendValue(field: FieldDef, value: Draft[string]): unknown {
  if (field.type === "bool" || field.type === "tags") return value;
  const text = String(value).trim();
  if (field.omitEmpty && text === "") return undefined;
  if (field.type === "number") return Number(text);
  return text;
}

/** 추가: 채운 칸을 모두 보냅니다(비운 선택 칸은 빼고). */
export function createBody(fields: FieldDef[], draft: Draft): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of fields) {
    const value = sendValue(field, draft[field.key]);
    if (value !== undefined && value !== "") body[field.key] = value;
  }
  return body;
}

/** 수정: 처음 값과 달라진 칸만 보냅니다(서버도 "보낸 칸만" 고침). 아무것도 안 바뀌었으면 {}. */
export function changedBody(fields: FieldDef[], original: Draft, draft: Draft): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.createOnly) continue;
    if (JSON.stringify(original[field.key]) === JSON.stringify(draft[field.key])) continue;
    const value = sendValue(field, draft[field.key]);
    if (value !== undefined) body[field.key] = value;
  }
  return body;
}

/** 비어 있는 필수 칸의 이름들. 비어 있으면 저장 단추를 막고 이 이름을 보여 줍니다. */
export function missingRequired(fields: FieldDef[], draft: Draft, creating: boolean): string[] {
  return fields
    .filter((field) => field.required && (creating || !field.createOnly))
    .filter((field) => String(draft[field.key] ?? "").trim() === "")
    .map((field) => field.label);
}

/** 숫자 칸에 숫자가 아닌 글자를 넣었는지. 서버에 보내기 전에 막습니다. */
export function badNumbers(fields: FieldDef[], draft: Draft): string[] {
  return fields
    .filter((field) => field.type === "number")
    .filter((field) => {
      const text = String(draft[field.key] ?? "").trim();
      return text !== "" && !Number.isFinite(Number(text));
    })
    .map((field) => field.label);
}

// ---------------------------------------------------------------- 목록 · 쪽

export type HiddenFilter = "all" | "shown" | "hidden";

/** 숨김 거르기 → 서버 쿼리의 hidden 값 (전부면 보내지 않음) */
export function hiddenParam(filter: HiddenFilter): boolean | undefined {
  return filter === "all" ? undefined : filter === "hidden";
}

/** 받은 목록 뒤에 다음 묶음을 이어 붙입니다. 같은 id 가 또 오면(그사이 추가 · 숨김) 한 번만 둡니다. */
export function appendPage<T extends { id: number | string }>(items: T[], page: AdminPage<T>): { items: T[]; nextCursor: number | null } {
  const seen = new Set(items.map((item) => item.id));
  return { items: [...items, ...page.items.filter((item) => !seen.has(item.id))], nextCursor: page.next_cursor };
}

/** 목록에서 같은 id 의 줄만 새 값으로 바꿉니다(고치기 · 숨김 · 정지 뒤). 자리와 나머지 줄은 그대로. */
export function replaceItem<T extends { id: number | string }>(items: T[], updated: T): T[] {
  return items.map((item) => (item.id === updated.id ? updated : item));
}

/** 목록에 보여 줄 이름(외국인 명소는 한글 · 영어 이름을 함께). */
export function rowName(kind: AdminKind, row: AdminSpot | AdminForeignerSpot): string {
  return kind === "spots" ? (row as AdminSpot).title : `${(row as AdminForeignerSpot).ko} · ${(row as AdminForeignerSpot).en}`;
}

/** 서버 오류 번호를 관리자에게 보일 말로. 서버가 글로 까닭을 주면(detail) 400 · 409 · 422 에는 그 글을 씁니다. */
export function adminErrorText(status: number | null, detail?: unknown): string {
  if (typeof detail === "string" && (status === 400 || status === 409 || status === 422)) return detail;
  if (status === null) return "서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.";
  if (status === 401) return "로그인이 풀렸어요. 다시 로그인해 주세요.";
  if (status === 403) return "관리자만 쓸 수 있어요.";
  if (status === 404) return "찾을 수 없어요. 목록을 새로 불러와 주세요.";
  if (status === 409) return "같은 slug 가 이미 있어요(숨긴 곳 포함). 다른 이름을 써 주세요.";
  if (status === 400 || status === 422) return "입력한 값을 서버가 받지 않았어요. 칸의 모양과 선택지를 확인해 주세요.";
  return `서버 오류(${status})가 났어요. 잠시 뒤 다시 해 주세요.`;
}
