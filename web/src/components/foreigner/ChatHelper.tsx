"use client";

// 한국어 도우미 챗봇: 오른쪽 아래 떠 있는 버튼 → 대화 창. 장소 · 음식 이름을 물으면 서버(/chat)의 AI 가 풀어 알려 줍니다.
// 구글 로그인(useLogin) 뒤 하루 무료 횟수(서버가 정함)만큼 무료, 그 뒤에는 이 브라우저에만 저장한 본인 Gemini 키로 묻습니다(ChatKeyPanel).
// 로그인한 사람은 개인정보 수집 · 이용에 동의해야 쓸 수 있습니다(useConsent → 동의 창 ConsentDialog, 서버도 403 으로 막음).
// 상태는 useChat, 문구는 화면 언어의 chat 묶음. 좁은 화면에서는 화면 전체를 덮는 창, 넓은 화면에서는 오른쪽 아래 작은 창.
import { useEffect, useRef, useState } from "react";
import { KeyRound, Loader2, LogIn, MessageCircleQuestion, Send, X } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { useConsent } from "@/hooks/useConsent";
import { useLogin } from "@/hooks/useLogin";
import { CHAT_MAX_CHARS, type ChatErrorKind, fillCount } from "@/lib/chat";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";
import { maskUserKey } from "@/lib/userKey";
import { ConsentDialog } from "./ConsentDialog";

type ChatTexts = ReturnType<typeof messagesFor>["chat"];

/** 실패 까닭 → 보여 줄 문구 */
function errorText(t: ChatTexts, needConsent: string, kind: ChatErrorKind): string {
  const byKind: Record<ChatErrorKind, string> = {
    login: t.needLogin,
    consent: needConsent,
    freeUsedUp: t.freeUsedUp,
    badKey: t.badKey,
    tooMany: t.tooMany,
    suspended: t.suspended,
    unavailable: t.unavailable,
    failed: t.failed,
  };
  return byKind[kind];
}

export function ChatHelper({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).chat;
  const p = messagesFor(lang).privacy;
  const [open, setOpen] = useState(false);
  const login = useLogin();
  const chat = useChat(lang, login.token);
  const consent = useConsent(login.token);
  const [keyOpen, setKeyOpen] = useState(false);
  const signedIn = Boolean(login.token);
  // 로그인했어도 지금 버전 동의가 있어야 물을 수 있습니다.
  const canAsk = signedIn && consent.state === "agreed";
  // 본인 키 칸: 직접 열었거나, 무료를 다 썼거나, 키를 이미 넣었거나, 키가 틀렸을 때
  const showKey = canAsk && (keyOpen || chat.freeLeft === 0 || Boolean(chat.userKey) || chat.error === "badKey");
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

  // 챗봇이 403(동의 없음 · 다른 곳에서 철회)을 받으면 서버 기준으로 다시 확인해 동의 창을 띄웁니다.
  const { recheck } = consent;
  useEffect(() => {
    if (chat.error === "consent") recheck();
  }, [chat.error, recheck]);

  // 첫 로그인 뒤 동의 창: 챗봇 창이 닫혀 있어도(구글에서 막 돌아온 때) 화면 가운데 띄웁니다.
  const consentDialog = (consent.state === "needed" || consent.state === "stale") && (
    <ConsentDialog
      lang={lang}
      stale={consent.state === "stale"}
      saving={consent.saving}
      saveFailed={consent.saveFailed}
      onAgree={consent.agree}
      onDecline={login.signOut}
    />
  );

  if (!open) {
    return (
      <>
        {consentDialog}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-primary-dark md:bottom-6 md:right-6"
        >
          <MessageCircleQuestion size={20} aria-hidden="true" />
          {t.open}
        </button>
      </>
    );
  }

  return (
    <>
      {consentDialog}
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

        {signedIn && (
          // 남은 무료 횟수(또는 본인 키 사용 중) · 키 넣기 · 로그아웃
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-sand px-4 py-2 text-xs text-muted">
            <span className="font-semibold text-ink">
              {chat.userKey ? t.usingOwnKey : chat.freeLeft !== null ? fillCount(t.freeLeft, chat.freeLeft) : ""}
            </span>
            <button type="button" onClick={() => setKeyOpen((v) => !v)} className="inline-flex items-center gap-1 underline">
              <KeyRound size={14} aria-hidden="true" />
              {t.keyTitle}
            </button>
            {canAsk && (
              <button
                type="button"
                onClick={() => window.confirm(p.inChat.withdrawConfirm) && consent.withdraw()}
                className="ml-auto underline"
              >
                {p.inChat.withdraw}
              </button>
            )}
            <button type="button" onClick={login.signOut} className={canAsk ? "underline" : "ml-auto underline"}>
              {t.signOut}
            </button>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
          <p className="break-keep text-sm text-muted">{t.lead}</p>
          {!login.configured && (
            <p role="alert" className="rounded-card border border-dashed border-line px-3 py-2 text-sm text-muted">
              {t.loginNotReady}
            </p>
          )}
          {login.configured && !login.loading && !signedIn && (
            // 로그인 전: 하루 무료 안내 + 구글 로그인
            <div className="space-y-3 rounded-card border border-line bg-sand px-4 py-4">
              <p className="break-keep text-sm text-ink">{t.signInLead}</p>
              <button
                type="button"
                onClick={login.signIn}
                className="inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                <LogIn size={16} aria-hidden="true" />
                {t.signIn}
              </button>
            </div>
          )}
          {signedIn && consent.state === "checking" && (
            <p role="status" className="flex items-center gap-2 text-sm text-muted">
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              {p.inChat.checking}
            </p>
          )}
          {signedIn && (consent.state === "needed" || consent.state === "stale") && (
            <p role="alert" className="rounded-card border border-dashed border-line px-3 py-2 text-sm text-muted">
              {p.inChat.needConsent}
            </p>
          )}
          {signedIn && consent.state === "error" && (
            // 동의 여부를 확인하지 못함(서버 꺼짐 등) — 다시 확인 버튼
            <div role="alert" className="space-y-2 rounded-card border border-dashed border-line px-3 py-2 text-sm text-muted">
              <p>{p.consent.failed}</p>
              <button type="button" onClick={consent.recheck} className="font-semibold text-primary underline">
                {p.inChat.giveConsent}
              </button>
            </div>
          )}
          {canAsk && chat.messages.length === 0 && (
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
              {errorText(t, p.inChat.needConsent, chat.error)}
            </p>
          )}
          {/* 본인 키 칸은 대화 맨 아래(오류 문구 바로 밑)에 — "아래에 키를 넣으세요" 안내와 맞게, 새 말과 함께 보이게 */}
          {showKey && <ChatKeyPanel t={t} userKey={chat.userKey} onSave={chat.rememberKey} onRemove={chat.forgetKey} />}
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
              disabled={!canAsk}
              rows={2}
              className="min-h-11 flex-1 resize-none rounded-card border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={!chat.canSend || !canAsk}
              aria-label={t.send}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-primary text-white hover:bg-primary-dark disabled:opacity-40"
            >
              <Send size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">{t.disclaimer}</p>
        </form>
      </div>
    </>
  );
}

/** 본인 Gemini 키 넣기 · 지우기. 키는 이 브라우저에만 저장하고, 화면에는 앞뒤 4글자만 보여 줍니다. */
function ChatKeyPanel({
  t,
  userKey,
  onSave,
  onRemove,
}: {
  t: ChatTexts;
  userKey: string | null;
  onSave: (raw: string) => boolean;
  onRemove: () => void;
}) {
  const [value, setValue] = useState("");
  const [badShape, setBadShape] = useState(false);

  return (
    <div className="space-y-2 rounded-card border border-line bg-sand px-4 py-3 text-sm">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <KeyRound size={16} className="text-primary" aria-hidden="true" />
        {t.keyTitle}
      </p>
      <p className="break-keep text-xs text-muted">{t.keyHelp}</p>
      {userKey ? (
        <div className="flex items-center gap-2">
          <code className="rounded bg-surface px-2 py-1 text-xs text-ink">{maskUserKey(userKey)}</code>
          <button type="button" onClick={onRemove} className="text-xs text-muted underline">
            {t.keyRemove}
          </button>
        </div>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const ok = onSave(value);
            setBadShape(!ok);
            if (ok) setValue("");
          }}
        >
          <input
            type="password"
            autoComplete="off"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={t.keyPlaceholder}
            aria-label={t.keyPlaceholder}
            className="min-w-0 flex-1 rounded-card border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!value.trim()}
            className="shrink-0 rounded-pill bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-40"
          >
            {t.keySave}
          </button>
        </form>
      )}
      {badShape && (
        <p role="alert" className="text-xs text-muted">
          {t.keyBadShape}
        </p>
      )}
      <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="inline-block text-xs text-primary underline">
        {t.keyGet}
      </a>
    </div>
  );
}
