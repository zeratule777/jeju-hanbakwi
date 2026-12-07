"use client";

// 관리자 AI 도우미의 상태: 지시 보내기 → 수정안 받기 → 하나씩 적용 · 버리기.
// 서버 부르기는 lib/api.ts, 계산은 lib/adminAi.ts. 저장은 기존 관리자 주소(POST · PATCH)로 합니다.
import { useCallback, useState } from "react";
import { AdminError, askAdminAi, createAdminItem, patchAdminItem } from "@/lib/api";
import { adminErrorText, type AdminKind } from "@/lib/admin";
import { aiErrorText, applyRequest, type AiProposal } from "@/lib/adminAi";

export type CardStatus = { state: "waiting" } | { state: "saving" } | { state: "applied" } | { state: "skipped" } | { state: "error"; message: string };
export type AiCard = { proposal: AiProposal; status: CardStatus };

export type AiState =
  | { status: "idle" }
  | { status: "asking" }
  | { status: "error"; message: string }
  | { status: "ready"; summary: string; dropped: string[]; cards: AiCard[] };

/** AI 에게 묻다 난 오류 */
function askErrorText(caught: unknown): string {
  return caught instanceof AdminError ? aiErrorText(caught.status, caught.detail) : aiErrorText(null);
}

/** 적용(저장)하다 난 오류 — 관리자 화면의 다른 저장과 같은 말 */
function saveErrorText(caught: unknown): string {
  return caught instanceof AdminError ? adminErrorText(caught.status, caught.detail) : adminErrorText(null);
}

/** onApplied: 하나라도 저장되면 표를 다시 받게 알려 줍니다. */
export function useAdminAi(kind: AdminKind, token: string, onApplied: () => void) {
  const [state, setState] = useState<AiState>({ status: "idle" });

  const ask = useCallback(
    async (instruction: string) => {
      const text = instruction.trim();
      if (!text) return;
      setState({ status: "asking" });
      try {
        const result = await askAdminAi(kind, text, token);
        setState({
          status: "ready",
          summary: result.summary,
          dropped: result.dropped,
          cards: result.proposals.map((proposal) => ({ proposal, status: { state: "waiting" } })),
        });
      } catch (caught) {
        setState({ status: "error", message: askErrorText(caught) });
      }
    },
    [kind, token],
  );

  const setCard = useCallback((index: number, status: CardStatus) => {
    setState((prev) =>
      prev.status === "ready" ? { ...prev, cards: prev.cards.map((card, i) => (i === index ? { ...card, status } : card)) } : prev,
    );
  }, []);

  /** [적용]: 수정안 하나를 기존 관리자 주소로 저장합니다. */
  const apply = useCallback(
    async (index: number) => {
      if (state.status !== "ready") return;
      const proposal = state.cards[index]?.proposal;
      if (!proposal) return;
      setCard(index, { state: "saving" });
      try {
        const request = applyRequest(proposal);
        if (request.method === "POST") await createAdminItem(kind, proposal.fields, token);
        else await patchAdminItem(kind, request.id, proposal.fields, token);
        setCard(index, { state: "applied" });
        onApplied();
      } catch (caught) {
        setCard(index, { state: "error", message: saveErrorText(caught) });
      }
    },
    [state, kind, token, setCard, onApplied],
  );

  return {
    state,
    ask,
    apply,
    skip: (index: number) => setCard(index, { state: "skipped" }),
    reset: () => setState({ status: "idle" }),
  };
}
