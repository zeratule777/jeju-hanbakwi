// 서버(api/) 부르기. 화면과 훅은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 서버 주소는 web/.env.local 의 NEXT_PUBLIC_API_URL (없으면 로컬 기본 주소).
import { chatErrorKind, historyToSend, type ChatErrorKind, type ChatMessage, type ChatReply, type ChatUsage } from "./chat";
import type { AdminKind, AdminPage, Me } from "./admin";
import type { AiResult } from "./adminAi";
import type { ConsentStatus } from "./consent";
import { buildQuery } from "./format";
import type { PageLang } from "./i18n/lang";
import { SPOT_PAGE_SIZE } from "./spots";
import type { ForeignerSpotDto, Spot } from "./types";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

/** 서버가 꺼져 있으면 오래 기다리지 않도록 몇 초 뒤 포기합니다. */
const TIMEOUT_MS = 5000;

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`서버 응답 ${response.status}`);
  return (await response.json()) as T;
}

/** GET /spots 의 응답. total 은 커서 없이 받은 첫 묶음에만 있고, 이어 받을 때는 null. */
export type SpotPage = { items: Spot[]; total: number | null; next_cursor: number | null };

/**
 * GET /spots — 검색어(q) · 테마로 서버가 거른 관광지 한 묶음(커서 방식).
 * 처음에는 cursor 없이, '더 보기'에서는 앞 응답의 next_cursor 를 보냅니다.
 */
export async function fetchSpotPage(filter: { q?: string; theme?: string }, cursor: number | null): Promise<SpotPage> {
  return getJson<SpotPage>(`/spots${buildQuery({ q: filter.q, theme: filter.theme, cursor, size: SPOT_PAGE_SIZE })}`);
}

/** GET /spots/{id} — 관광지 하나. 없는 번호면 null (서버 404). */
export async function fetchSpot(id: string): Promise<Spot | null> {
  const response = await fetch(`${API_BASE}/spots/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (response.status === 404 || response.status === 422) return null; // 422: 숫자가 아닌 번호
  if (!response.ok) throw new Error(`서버 응답 ${response.status}`);
  return (await response.json()) as Spot;
}

/** GET /foreigner-spots — 외국인 여행자용 명소 전부 (20곳뿐이라 거르기는 화면 쪽에서). */
export async function fetchForeignerSpots(): Promise<ForeignerSpotDto[]> {
  const body = await getJson<{ items: ForeignerSpotDto[]; total: number }>("/foreigner-spots");
  return body.items;
}

/** POST /chat 이 실패했을 때. kind 로 화면이 '쉬는 중' / '다시 해 보세요' 를 고릅니다. */
export class ChatError extends Error {
  kind: ChatErrorKind;
  constructor(kind: ChatErrorKind) {
    super(`챗봇 실패: ${kind}`);
    this.kind = kind;
  }
}

/** AI 답은 몇 초에서 30초까지 걸립니다(서버가 붐비는 모델 대신 가벼운 모델로 다시 물을 때). 그보다 조금 넉넉히 기다립니다. */
const CHAT_TIMEOUT_MS = 45_000;

/** 로그인 토큰과(있으면) 본인 키를 머리글로. 본인 키는 이 브라우저에만 저장하고 물을 때만 보냅니다. */
function chatHeaders(token: string, userKey: string | null): Record<string, string> {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...(userKey ? { "X-Gemini-Key": userKey } : {}),
  };
}

/** POST /chat — 한국어 도우미의 답 한 개(로그인 필요). 지난 말은 historyToSend 로 줄여 보냅니다. */
export async function askChat(
  lang: PageLang,
  messages: ChatMessage[],
  auth: { token: string; userKey: string | null },
): Promise<ChatReply> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: chatHeaders(auth.token, auth.userKey),
      body: JSON.stringify({ lang, messages: historyToSend(messages) }),
      signal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
    });
  } catch {
    throw new ChatError(chatErrorKind(null)); // 서버가 꺼져 있거나 시간 초과
  }
  if (!response.ok) throw new ChatError(chatErrorKind(response.status));
  return (await response.json()) as ChatReply;
}

/** GET /chat/usage — 남은 무료 횟수(로그인 필요). */
export async function fetchChatUsage(token: string): Promise<ChatUsage> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/chat/usage`, { headers: chatHeaders(token, null), signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new ChatError("failed");
  }
  if (!response.ok) throw new ChatError(chatErrorKind(response.status));
  return (await response.json()) as ChatUsage;
}

/** /me/consent 가 실패했을 때. status: 서버 상태 번호(닿지 못하면 null) — 409 는 화면의 동의서가 옛것. */
export class ConsentError extends Error {
  status: number | null;
  constructor(status: number | null) {
    super(`동의 요청 실패 ${status ?? "연결 안 됨"}`);
    this.status = status;
  }
}

async function consentRequest(token: string, init: RequestInit = {}): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/me/consent`, {
      ...init,
      headers: chatHeaders(token, null),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new ConsentError(null);
  }
  if (!response.ok) throw new ConsentError(response.status);
  return response;
}

/** GET /me/consent — 지금 버전의 개인정보 동의를 했는지(로그인 필요). */
export async function fetchConsent(token: string): Promise<ConsentStatus> {
  return (await (await consentRequest(token)).json()) as ConsentStatus;
}

/** POST /me/consent — 화면이 보여 준 동의서 버전으로 동의합니다. */
export async function agreeConsent(token: string, version: string): Promise<ConsentStatus> {
  const response = await consentRequest(token, { method: "POST", body: JSON.stringify({ version }) });
  return (await response.json()) as ConsentStatus;
}

/** DELETE /me/consent — 동의 철회. */
export async function withdrawConsent(token: string): Promise<void> {
  await consentRequest(token, { method: "DELETE" });
}

// ---------------------------------------------------------------- 내 정보 · 관리자 (/me, /admin)

/** /me · /admin 이 실패했을 때. status: 서버 상태 번호(닿지 못하면 null), detail: 서버가 준 까닭. */
export class AdminError extends Error {
  status: number | null;
  detail: unknown;
  constructor(status: number | null, detail?: unknown) {
    super(`관리자 요청 실패 ${status ?? "연결 안 됨"}`);
    this.status = status;
    this.detail = detail;
  }
}

async function authedJson<T>(path: string, token: string, init: RequestInit = {}, timeoutMs = TIMEOUT_MS): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: chatHeaders(token, null),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new AdminError(null);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new AdminError(response.status, body?.detail);
  }
  return (await response.json()) as T;
}

/** GET /me — 관리자인지 · 이용 정지인지(로그인 필요). */
export async function fetchMe(token: string): Promise<Me> {
  return authedJson<Me>("/me", token);
}

/** GET /admin/{spots | foreigner-spots | users} — 숨긴 곳까지, 검색 · 커서(앞 응답의 next_cursor). */
export async function fetchAdminPage<T>(
  kind: AdminKind | "users",
  params: { q?: string; hidden?: boolean; cursor?: number; size: number },
  token: string,
): Promise<AdminPage<T>> {
  return authedJson<AdminPage<T>>(`/admin/${kind}${buildQuery(params)}`, token);
}

/** POST /admin/{spots | foreigner-spots} — 새 여행지. */
export async function createAdminItem<T>(kind: AdminKind, body: Record<string, unknown>, token: string): Promise<T> {
  return authedJson<T>(`/admin/${kind}`, token, { method: "POST", body: JSON.stringify(body) });
}

/** PATCH /admin/{spots | foreigner-spots | users}/{id} — 보낸 칸만 고치기 · 숨김 · 이용 정지. */
export async function patchAdminItem<T>(kind: AdminKind | "users", id: number | string, body: Record<string, unknown>, token: string): Promise<T> {
  return authedJson<T>(`/admin/${kind}/${encodeURIComponent(String(id))}`, token, { method: "PATCH", body: JSON.stringify(body) });
}

/** POST /admin/ai/proposals — AI 에게 지시해 수정안만 받습니다(저장은 위 create · patch 로). AI 가 길게 생각해 오래 기다립니다. */
export async function askAdminAi(kind: AdminKind, instruction: string, token: string): Promise<AiResult> {
  return authedJson<AiResult>("/admin/ai/proposals", token, { method: "POST", body: JSON.stringify({ kind, instruction }) }, 60_000);
}
