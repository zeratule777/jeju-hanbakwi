"use client";

// 한국어 도우미 챗봇의 상태: 나눈 말 · 적는 중인 글 · 기다리는 중 · 실패 까닭.
// 서버는 대화를 저장하지 않으므로, 지난 말은 여기서 들고 있다가 매번 함께 보냅니다(새로 고치면 사라짐).
import { useState } from "react";
import { askChat, ChatError } from "@/lib/api";
import { canSend, type ChatErrorKind, type ChatMessage } from "@/lib/chat";
import type { PageLang } from "@/lib/i18n/lang";

export function useChat(lang: PageLang) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ChatErrorKind | null>(null);

  async function send(text: string = draft) {
    const question = text.trim();
    if (!canSend(question, busy)) return;
    const asked: ChatMessage[] = [...messages, { role: "user", text: question }];
    setMessages(asked); // 답을 기다리는 동안에도 내 질문이 바로 보이게
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const reply = await askChat(lang, asked);
      setMessages([...asked, { role: "assistant", text: reply }]);
    } catch (caught) {
      // 실패한 질문은 대화에서 빼고 입력 칸에 돌려놓아, 고치거나 그대로 다시 보낼 수 있게 합니다.
      setMessages(messages);
      setDraft(question);
      setError(caught instanceof ChatError ? caught.kind : "failed");
    } finally {
      setBusy(false);
    }
  }

  return { messages, draft, setDraft, busy, error, send, canSend: canSend(draft, busy) };
}
