"use client";

// 한국어 도우미 챗봇의 상태: 나눈 말 · 적는 중인 글 · 기다리는 중 · 실패 까닭 · 남은 무료 횟수 · 본인 키.
// 서버는 대화를 저장하지 않으므로, 지난 말은 여기서 들고 있다가 매번 함께 보냅니다(새로 고치면 사라짐).
// 로그인 토큰은 useLogin 이 주고, 본인 키는 이 브라우저에만 저장합니다(lib/userKey.ts).
import { useEffect, useState } from "react";
import { askChat, ChatError, fetchChatUsage } from "@/lib/api";
import { canSend, type ChatErrorKind, type ChatMessage } from "@/lib/chat";
import type { PageLang } from "@/lib/i18n/lang";
import { clearUserKey, loadUserKey, saveUserKey } from "@/lib/userKey";

export function useChat(lang: PageLang, token: string | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ChatErrorKind | null>(null);
  const [freeLeft, setFreeLeft] = useState<number | null>(null); // 아직 모르면 null
  // 본인 키는 브라우저 저장소에서 꺼냅니다(서버에서 그릴 때는 null). 키 칸은 로그인 뒤 창을 열어야 보여 화면이 어긋나지 않습니다.
  const [userKey, setUserKey] = useState<string | null>(() => loadUserKey());

  // 로그인하면 남은 무료 횟수를 물어 둡니다(창 위에 보여 줌). 실패해도 묻기는 그대로 됩니다.
  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetchChatUsage(token)
      .then((usage) => alive && setFreeLeft(usage.free_left))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [token]);

  async function send(text: string = draft) {
    const question = text.trim();
    if (!canSend(question, busy)) return;
    if (!token) {
      setError("login");
      return;
    }
    const asked: ChatMessage[] = [...messages, { role: "user", text: question }];
    setMessages(asked); // 답을 기다리는 동안에도 내 질문이 바로 보이게
    setDraft("");
    setError(null);
    setBusy(true);
    try {
      const result = await askChat(lang, asked, { token, userKey });
      setMessages([...asked, { role: "assistant", text: result.reply }]);
      setFreeLeft(result.free_left);
    } catch (caught) {
      // 실패한 질문은 대화에서 빼고 입력 칸에 돌려놓아, 고치거나 그대로 다시 보낼 수 있게 합니다.
      setMessages(messages);
      setDraft(question);
      const kind = caught instanceof ChatError ? caught.kind : "failed";
      setError(kind);
      if (kind === "freeUsedUp") setFreeLeft(0);
    } finally {
      setBusy(false);
    }
  }

  /** 본인 키 저장. 모양이 틀리면 false(저장하지 않음). */
  function rememberKey(raw: string): boolean {
    const key = saveUserKey(raw);
    if (!key) return false;
    setUserKey(key);
    setError(null);
    return true;
  }

  function forgetKey() {
    clearUserKey();
    setUserKey(null);
  }

  return { messages, draft, setDraft, busy, error, freeLeft, userKey, rememberKey, forgetKey, send, canSend: canSend(draft, busy) };
}
