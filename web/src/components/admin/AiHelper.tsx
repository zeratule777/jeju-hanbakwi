"use client";

// 관리자 AI 도우미: 지시를 쓰면 AI(Gemini)가 수정안을 만들고, 관리자가 카드마다 [적용] · [버리기]를 고릅니다.
// AI 는 저장하지 않습니다. [적용]을 눌러야 기존 관리자 주소로 저장되고, 아래 표가 새로 불러와집니다.
import { useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, inputClass } from "@/components/ui";
import { useAdminAi, type AiCard } from "@/hooks/useAdminAi";
import type { AdminKind } from "@/lib/admin";
import { checkFields, fieldLabel, OP_LABELS, showValue } from "@/lib/adminAi";

const EXAMPLES: Record<AdminKind, string[]> = {
  spots: ["만장굴 한 줄 소개를 더 생생하게 고쳐 줘", "실내 여부가 틀린 곳을 바로잡아 줘"],
  "foreigner-spots": ["새별오름을 오름 명소로 추가해 줘", "사진 없는 곳은 숨겨 줘"],
};

function ProposalCard({ kind, card: item, onApply, onSkip }: { kind: AdminKind; card: AiCard; onApply: () => void; onSkip: () => void }) {
  const { proposal: p, status } = item;
  const check = checkFields(kind, p);
  const done = status.state === "applied" || status.state === "skipped";
  return (
    <li className={`space-y-2 px-4 py-3 ${done ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-pill bg-sand px-3 py-0.5 text-xs font-semibold">{OP_LABELS[p.op]}</span>
        <span className="font-semibold">
          {p.name}
          {p.target !== null && <span className="ml-1 text-sm font-normal text-muted">#{p.target}</span>}
        </span>
      </div>
      {p.reason && <p className="text-sm text-muted">{p.reason}</p>}
      {(p.op === "add" || p.op === "update") && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {Object.entries(p.fields).map(([key, value]) => (
            <div key={key} className="contents">
              <dt className="text-muted">{fieldLabel(kind, key)}</dt>
              <dd className="break-words">
                {p.before && <span className="text-muted line-through">{showValue(p.before[key])}</span>}
                {p.before && " → "}
                {showValue(value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {check.length > 0 && !done && (
        <p className="text-sm font-semibold text-primary">확인 필요: {check.join(" · ")} — AI 가 쓴 내용이라 틀릴 수 있어요.</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {status.state === "applied" ? (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
            <Check size={16} aria-hidden="true" /> 저장했어요
          </span>
        ) : status.state === "skipped" ? (
          <span className="text-sm text-muted">버렸어요</span>
        ) : (
          <>
            <button type="button" className={btnPrimary} disabled={status.state === "saving"} onClick={onApply}>
              <Check size={14} aria-hidden="true" /> {status.state === "saving" ? "저장하는 중…" : "적용"}
            </button>
            <button type="button" className={btnOutline} disabled={status.state === "saving"} onClick={onSkip}>
              <X size={14} aria-hidden="true" /> 버리기
            </button>
          </>
        )}
        {status.state === "error" && (
          <p role="alert" className="text-sm font-semibold text-primary">
            {status.message}
          </p>
        )}
      </div>
    </li>
  );
}

export function AiHelper({ kind, token, onApplied }: { kind: AdminKind; token: string; onApplied: () => void }) {
  const ai = useAdminAi(kind, token, onApplied);
  const [text, setText] = useState("");
  const asking = ai.state.status === "asking";
  const state = ai.state;

  return (
    <section aria-label="AI 도우미" className={`${card} space-y-3 p-4`}>
      <h2 className="flex items-center gap-2 font-bold">
        <Sparkles size={18} className="text-primary" aria-hidden="true" /> AI 도우미
      </h2>
      <p className="text-sm text-muted">하고 싶은 일을 글로 쓰면 AI 가 수정안을 만들어요. [적용]을 누른 것만 저장돼요. 사진은 AI 가 건드리지 않아요.</p>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void ai.ask(text);
        }}
      >
        <label htmlFor={`ai-${kind}`} className="sr-only">
          AI 에게 시킬 일
        </label>
        <input
          id={`ai-${kind}`}
          className={inputClass}
          value={text}
          maxLength={500}
          placeholder={`예: ${EXAMPLES[kind][0]}`}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className={`${btnPrimary} shrink-0 whitespace-nowrap`} disabled={asking || !text.trim()}>
          <Sparkles size={14} aria-hidden="true" /> {asking ? "만드는 중…" : "수정안 받기"}
        </button>
      </form>
      {state.status === "idle" && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES[kind].map((example) => (
            <button key={example} type="button" className="text-sm text-muted underline" onClick={() => setText(example)}>
              {example}
            </button>
          ))}
        </div>
      )}

      {state.status === "asking" && <Loading text="AI 가 수정안을 만드는 중이에요(최대 1분)..." />}
      {state.status === "error" && (
        <p role="alert" className="text-sm font-semibold text-primary">
          {state.message}
        </p>
      )}
      {state.status === "ready" && (
        <div className="space-y-2">
          {state.summary && <p className="text-sm">{state.summary}</p>}
          {state.cards.length === 0 ? (
            <p className="text-sm text-muted">만들 수 있는 수정안이 없어요. 지시를 더 구체적으로 써 보세요.</p>
          ) : (
            <ul className={`${card} divide-y divide-line`}>
              {state.cards.map((item, index) => (
                <ProposalCard key={index} kind={kind} card={item} onApply={() => void ai.apply(index)} onSkip={() => ai.skip(index)} />
              ))}
            </ul>
          )}
          {state.dropped.length > 0 && (
            <details className="text-sm text-muted">
              <summary>규칙에 맞지 않아 뺀 안 {state.dropped.length}개</summary>
              <ul className="mt-1 list-disc pl-5">
                {state.dropped.map((reason, index) => (
                  <li key={index}>{reason}</li>
                ))}
              </ul>
            </details>
          )}
          <button type="button" className="text-sm text-muted underline" onClick={ai.reset}>
            닫기
          </button>
        </div>
      )}
    </section>
  );
}
