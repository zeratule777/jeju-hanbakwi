// 한국어 도우미 챗봇의 계산(순수 함수). 화면 없이 테스트합니다. 서버 약속은 docs/api.md 의 POST /chat.

export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; text: string };

/** 서버가 받는 질문 · 도우미의 지난 답의 최대 길이와 지난 말 개수(docs/api.md). 넘기면 서버가 422 로 막습니다. */
export const CHAT_MAX_CHARS = 500;
export const CHAT_ANSWER_MAX = 4000;
export const CHAT_HISTORY = 12;

/** 보낼 수 있는 질문인지: 비어 있지 않고, 너무 길지 않고, 답을 기다리는 중이 아님. */
export function canSend(text: string, busy: boolean): boolean {
  const length = text.trim().length;
  return !busy && length > 0 && length <= CHAT_MAX_CHARS;
}

/**
 * 서버에 보낼 지난 말. 최근 CHAT_HISTORY 개만 보내고(AI 비용), 잘린 앞머리가 도우미 말이면 뺍니다.
 * 대화는 사람이 먼저 꺼낸 말로 시작해야 AI 가 흐름을 바로 읽습니다.
 */
export function historyToSend(messages: ChatMessage[]): ChatMessage[] {
  const recent = messages.slice(-CHAT_HISTORY);
  while (recent.length > 0 && recent[0].role === "assistant") recent.shift();
  // 아주 긴 답이 와도 이어 묻기가 막히지 않게, 지난 답은 서버가 받는 길이까지만 보냅니다.
  return recent.map((m) => (m.role === "assistant" ? { ...m, text: m.text.slice(0, CHAT_ANSWER_MAX) } : m));
}

/**
 * 실패 까닭(docs/api.md 의 POST /chat 오류 표). 화면은 까닭마다 할 일이 다릅니다.
 * login 401 → 로그인 버튼 · consent 403 → 개인정보 동의 창 · freeUsedUp 402 → 본인 키 칸 · badKey 400 → 키 다시 확인 · tooMany 429 → 잠시 뒤
 * suspended 423 → 이용 정지 안내(동의 창을 띄우지 않음) · unavailable 503 → 쉬는 중 · failed 그 밖(502 · 연결 실패 · 시간 초과) → 다시 보내기
 */
export type ChatErrorKind = "login" | "consent" | "freeUsedUp" | "badKey" | "tooMany" | "suspended" | "unavailable" | "failed";

const KIND_BY_STATUS: Record<number, ChatErrorKind> = { 401: "login", 403: "consent", 402: "freeUsedUp", 400: "badKey", 429: "tooMany", 423: "suspended", 503: "unavailable" };

export function chatErrorKind(status: number | null): ChatErrorKind {
  return (status !== null && KIND_BY_STATUS[status]) || "failed";
}

/** POST /chat 의 응답. key_source: 이번 답에 쓴 키, free_left: 남은 무료 횟수 */
export type ChatReply = { reply: string; key_source: "server" | "user"; free_left: number };
export type ChatUsage = { free_total: number; free_used: number; free_left: number };

/** 문구 안의 {n} 을 숫자로 바꿉니다(앱과 같은 문구를 쓰려고 함수 대신 빈칸 글로 둠). */
export function fillCount(template: string, n: number): string {
  return template.replace("{n}", String(n));
}
