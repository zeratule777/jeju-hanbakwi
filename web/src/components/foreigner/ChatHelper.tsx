"use client";

// 한국어 도우미 챗봇: 오른쪽 아래 떠 있는 버튼 → 대화 창. 장소 · 음식 이름을 물으면 서버(/chat)의 AI 가 풀어 알려 줍니다.
// 상태는 useChat, 문구는 화면 언어의 chat 묶음. 좁은 화면에서는 화면 전체를 덮는 창, 넓은 화면에서는 오른쪽 아래 작은 창.
import { useEffect, useRef, useState } from "react";
import { Loader2, MessageCircleQuestion, Send, X } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { CHAT_MAX_CHARS } from "@/lib/chat";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export function ChatHelper({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).chat;
  const [open, setOpen] = useState(false);
  const chat = useChat(lang);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // 창을 열면 바로 적을 수 있게 입력 칸으로, Esc 로 닫기.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // 새 말이 오면 맨 아래로.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat.messages.length, chat.busy]);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-primary-dark md:bottom-6 md:right-6"
      >
        <MessageCircleQuestion size={20} aria-hidden="true" />
        {t.open}
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={t.title}
      className="fixed inset-0 z-50 flex flex-col bg-surface md:inset-auto md:bottom-6 md:right-6 md:h-[600px] md:max-h-[calc(100dvh-3rem)] md:w-[400px] md:rounded-card md:border md:border-line md:shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <h2 className="flex items-center gap-2 font-bold text-ink">
          <MessageCircleQuestion size={20} className="text-primary" aria-hidden="true" />
          {t.title}
        </h2>
        <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="rounded-pill p-1.5 text-muted hover:bg-sand">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
        <p className="break-keep text-sm text-muted">{t.lead}</p>
        {chat.messages.length === 0 && (
          // 처음에는 눌러 볼 수 있는 보기 질문(빈 상태)
          <div className="flex flex-wrap gap-2">
            {t.examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => chat.send(example)}
                disabled={chat.busy}
                className="rounded-pill border border-line bg-sand px-3 py-1.5 text-sm text-ink hover:border-primary"
              >
                {example}
              </button>
            ))}
          </div>
        )}
        {chat.messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              aria-label={message.role === "user" ? t.you : t.helper}
              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-card px-3 py-2 text-sm leading-relaxed ${
                message.role === "user" ? "bg-primary text-white" : "border border-line bg-sand text-ink"
              }`}
            >
              {message.text}
            </p>
          </div>
        ))}
        {chat.busy && (
          <p role="status" className="flex items-center gap-2 text-sm text-muted">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            {t.thinking}
          </p>
        )}
        {chat.error && (
          <p role="alert" className="rounded-card border border-dashed border-line px-3 py-2 text-sm text-muted">
            {chat.error === "unavailable" ? t.unavailable : t.failed}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <form
        className="border-t border-line px-3 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          chat.send();
        }}
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={chat.draft}
            onChange={(event) => chat.setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter 는 보내기, Shift+Enter 는 줄바꿈. 한글 · 일본어 입력 중(조합 중)에는 보내지 않습니다.
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                chat.send();
              }
            }}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            maxLength={CHAT_MAX_CHARS}
            rows={2}
            className="min-h-11 flex-1 resize-none rounded-card border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!chat.canSend}
            aria-label={t.send}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-primary text-white hover:bg-primary-dark disabled:opacity-40"
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">{t.disclaimer}</p>
      </form>
    </div>
  );
}
