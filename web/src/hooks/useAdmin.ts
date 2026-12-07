"use client";

// 관리자 화면의 상태: 내가 관리자인지(/me), 표 한 개의 목록 · 검색 · 더 보기 · 저장(/admin).
// 서버 부르기는 lib/api.ts, 계산은 lib/admin.ts. 막는 일은 서버가 하고, 화면은 보여 줄지만 정합니다.
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminError, createAdminItem, fetchAdminPage, fetchMe, patchAdminItem } from "@/lib/api";
import { ADMIN_PAGE_SIZE, adminErrorText, appendPage, hiddenParam, needsRelogin, replaceItem, type AdminKind, type HiddenFilter, type Me } from "@/lib/admin";

function errorText(caught: unknown): string {
  return caught instanceof AdminError ? adminErrorText(caught.status, caught.detail) : adminErrorText(null);
}

export type MeState =
  | { status: "signedOut" }
  | { status: "checking" }
  | { status: "ready"; me: Me }
  | { status: "error"; message: string; relogin: boolean };

/** 로그인 토큰으로 /me 를 물어 관리자인지 봅니다. 서버가 꺼져 있으면 error. */
export function useMe(token: string | null): MeState {
  // 토큰마다 결과를 적어 두고, 지금 토큰의 것이 아니면 '확인 중'으로 봅니다(useConsent 와 같은 방법).
  const [result, setResult] = useState<{ token: string; state: MeState } | null>(null);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetchMe(token)
      .then((me) => alive && setResult({ token, state: { status: "ready", me } }))
      .catch(
        (caught) =>
          alive &&
          setResult({
            token,
            state: { status: "error", message: errorText(caught), relogin: caught instanceof AdminError && needsRelogin(caught.status) },
          }),
      );
    return () => {
      alive = false;
    };
  }, [token]);

  if (!token) return { status: "signedOut" };
  return result?.token === token ? result.state : { status: "checking" };
}

type MoreStatus = "idle" | "loading" | "error";
export type ListState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: T[]; nextCursor: number | null; more: MoreStatus };

/**
 * 관리자 표 하나(여행지 두 가지 · 사용자). 커서 방식: 처음 묶음을 받고, '더 보기'를 누르면 next_cursor 로 이어 붙입니다.
 * 검색어 · 숨김 거르기가 바뀌면 처음부터 다시 받습니다.
 */
export function useAdminTable<T extends { id: number | string }>(kind: AdminKind | "users", token: string) {
  const [q, setQ] = useState("");
  const [hidden, setHidden] = useState<HiddenFilter>("all");
  const [reloadKey, setReloadKey] = useState(0);
  // 받은 결과에 "어떤 조건으로 받았는지"를 함께 적어, 조건이 바뀌면 바로 '불러오는 중'으로 보이게 합니다.
  const key = `${kind}|${q}|${hidden}|${reloadKey}`;
  const [result, setResult] = useState<{ key: string; state: ListState<T> } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const paramsFor = useCallback(
    (cursor: number | null) => ({
      q: q || undefined,
      hidden: kind === "users" ? undefined : hiddenParam(hidden),
      cursor: cursor ?? undefined,
      size: ADMIN_PAGE_SIZE,
    }),
    [kind, q, hidden],
  );

  useEffect(() => {
    let alive = true;
    fetchAdminPage<T>(kind, paramsFor(null), token)
      .then((body) => alive && setResult({ key, state: { status: "ready", ...appendPage([], body), more: "idle" } }))
      .catch((caught) => alive && setResult({ key, state: { status: "error", message: errorText(caught) } }));
    return () => {
      alive = false;
    };
  }, [kind, token, key, paramsFor]);

  const list = useMemo<ListState<T>>(() => (result?.key === key ? result.state : { status: "loading" }), [result, key]);

  /** 지금 상태가 이 조건의 '받은 목록'일 때만 고칩니다(그사이 검색어가 바뀌었으면 버림). */
  const updateReady = useCallback(
    (forKey: string, change: (state: Extract<ListState<T>, { status: "ready" }>) => ListState<T>) =>
      setResult((prev) => (prev?.key === forKey && prev.state.status === "ready" ? { key: forKey, state: change(prev.state) } : prev)),
    [],
  );

  /** '더 보기': 받은 것 뒤에 다음 묶음을 이어 붙입니다. */
  const loadMore = useCallback(async () => {
    if (list.status !== "ready" || list.nextCursor === null || list.more === "loading") return;
    const forKey = key;
    updateReady(forKey, (state) => ({ ...state, more: "loading" }));
    try {
      const body = await fetchAdminPage<T>(kind, paramsFor(list.nextCursor), token);
      updateReady(forKey, (state) => ({ ...state, ...appendPage(state.items, body), more: "idle" }));
    } catch {
      updateReady(forKey, (state) => ({ ...state, more: "error" }));
    }
  }, [list, key, kind, token, paramsFor, updateReady]);

  const reload = useCallback(() => setReloadKey((n) => n + 1), []);

  /** 저장 하나를 보냅니다. 성공하면 true, 실패하면 까닭을 actionError 에. */
  const run = useCallback(async <R,>(send: () => Promise<R>): Promise<R | null> => {
    setSaving(true);
    setActionError(null);
    try {
      return await send();
    } catch (caught) {
      setActionError(errorText(caught));
      return null;
    } finally {
      setSaving(false);
    }
  }, []);

  /** 추가: 새 줄이 어느 자리에 들어갈지 몰라 처음부터 다시 받습니다. */
  const create = useCallback(
    async (body: Record<string, unknown>) => {
      const row = await run(() => createAdminItem<T>(kind as AdminKind, body, token));
      if (row) reload();
      return row !== null;
    },
    [kind, token, run, reload],
  );

  /** 고치기 · 숨김 · 정지: 받은 목록에서 그 줄만 서버가 돌려준 값으로 바꿉니다(더 보기로 받은 자리를 잃지 않게). */
  const patch = useCallback(
    async (id: number | string, body: Record<string, unknown>) => {
      const forKey = key;
      const row = await run(() => patchAdminItem<T>(kind, id, body, token));
      if (row) updateReady(forKey, (state) => ({ ...state, items: replaceItem(state.items, row) }));
      return row !== null;
    },
    [key, kind, token, run, updateReady],
  );

  return {
    list,
    hidden,
    saving,
    actionError,
    clearActionError: () => setActionError(null),
    search: (text: string) => setQ(text.trim()),
    filter: setHidden,
    loadMore,
    reload,
    create,
    patch,
  };
}
