// 한국어 도우미 챗봇의 계산: 보낼 수 있는지 · 보낼 지난 말 · 실패 까닭.
import { describe, expect, it } from "vitest";
import { FOREIGN_LANGS, type PageLang } from "./i18n/lang";
import { messagesFor } from "./i18n/messages";
import { CHAT_ANSWER_MAX, CHAT_HISTORY, CHAT_MAX_CHARS, canSend, chatErrorKind, fillCount, historyToSend, type ChatMessage } from "./chat";

const talk = (count: number): ChatMessage[] =>
  Array.from({ length: count }, (_, i) => ({ role: i % 2 === 0 ? "user" : "assistant", text: `말 ${i}` }));

describe("canSend", () => {
  it("빈 글 · 공백만 · 너무 긴 글 · 기다리는 중에는 못 보냄", () => {
    expect(canSend("몸국이 뭐예요?", false)).toBe(true);
    expect(canSend("", false)).toBe(false);
    expect(canSend("   ", false)).toBe(false);
    expect(canSend("가".repeat(CHAT_MAX_CHARS), false)).toBe(true);
    expect(canSend("가".repeat(CHAT_MAX_CHARS + 1), false)).toBe(false);
    expect(canSend("몸국", true)).toBe(false);
  });
});

describe("historyToSend", () => {
  it("짧은 대화는 그대로", () => {
    expect(historyToSend(talk(3))).toEqual(talk(3));
  });

  it("길면 최근 것만, 사람 말로 시작", () => {
    const sent = historyToSend(talk(15)); // 0~14, 최근 12개는 3~14 → 3 은 도우미 말이라 빼고 4~14
    expect(sent.length).toBeLessThanOrEqual(CHAT_HISTORY);
    expect(sent[0]).toEqual({ role: "user", text: "말 4" });
    expect(sent.at(-1)).toEqual({ role: "user", text: "말 14" });
  });

  it("긴 지난 답은 서버가 받는 길이까지 자름(질문은 그대로)", () => {
    const sent = historyToSend([
      { role: "user", text: "몸국?" },
      { role: "assistant", text: "가".repeat(CHAT_ANSWER_MAX + 10) },
      { role: "user", text: "맵나요?" },
    ]);
    expect(sent[1].text).toHaveLength(CHAT_ANSWER_MAX);
    expect(sent[2].text).toBe("맵나요?");
  });

  it("원래 목록은 바꾸지 않음", () => {
    const all = talk(15);
    historyToSend(all);
    expect(all).toHaveLength(15);
  });
});

describe("chatErrorKind", () => {
  it("로그인 · 무료 다 씀 · 키 틀림 · 너무 빠름을 가려냄", () => {
    expect(chatErrorKind(401)).toBe("login");
    expect(chatErrorKind(403)).toBe("consent"); // 개인정보 동의 없음 → 동의 창
    expect(chatErrorKind(402)).toBe("freeUsedUp");
    expect(chatErrorKind(400)).toBe("badKey");
    expect(chatErrorKind(429)).toBe("tooMany");
    expect(chatErrorKind(423)).toBe("suspended"); // 관리자가 이용 정지 → 동의 창이 아니라 정지 안내
  });

  it("503 은 쉬는 중, 나머지는 잠깐 실패", () => {
    expect(chatErrorKind(503)).toBe("unavailable");
    expect(chatErrorKind(502)).toBe("failed");
    expect(chatErrorKind(null)).toBe("failed");
  });
});

describe("fillCount", () => {
  it("{n} 을 숫자로 채움", () => {
    expect(fillCount("무료 {n}번 남음", 2)).toBe("무료 2번 남음");
    expect(fillCount("Free questions left: {n}", 0)).toBe("Free questions left: 0");
  });
});

describe("챗봇 문구", () => {
  const HANGUL = /\p{Script=Hangul}/u;
  const ALL: PageLang[] = ["ko", ...FOREIGN_LANGS];

  it("다섯 언어 모두 빈 칸이 없고, 보기 질문은 셋", () => {
    for (const lang of ALL) {
      const t = messagesFor(lang).chat;
      for (const [key, text] of Object.entries(t)) expect(text, `${lang}.chat.${key}`).toBeTruthy();
      expect(t.examples).toHaveLength(3);
      expect(t.freeLeft, `${lang}.chat.freeLeft`).toContain("{n}"); // 남은 횟수 자리
    }
  });

  it("외국어 화면: 안내 문구에 한국어를 그대로 두지 않았고, 보기 질문 · 입력 예시에는 한글 이름을 일부러 넣었다", () => {
    for (const lang of FOREIGN_LANGS) {
      const { examples, placeholder, ...rest } = messagesFor(lang).chat;
      for (const [key, text] of Object.entries(rest)) expect(HANGUL.test(text), `${lang}.chat.${key}: "${text}"`).toBe(false);
      for (const text of [...examples, placeholder]) expect(HANGUL.test(text), `${lang}: "${text}"`).toBe(true);
    }
  });

  it("보기 질문은 서버가 받는 길이 안", () => {
    for (const lang of ALL) for (const text of messagesFor(lang).chat.examples) expect(canSend(text, false)).toBe(true);
  });
});
