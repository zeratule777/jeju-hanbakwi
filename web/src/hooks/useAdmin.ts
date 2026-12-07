"use client";

// 관리자 화면의 상태: 내가 관리자인지(/me), 표 한 개의 목록 · 검색 · 쪽 · 저장(/admin).
// 서버 부르기는 lib/api.ts, 계산은 lib/admin.ts. 막는 일은 서버가 하고, 화면은 보여 줄지만 정합니다.
import { useCallback, useEffect, useState } from "react";
import { AdminError, createAdminItem, fetchAdminPage, fetchMe, patchAdminItem } from "@/lib/api";
import { ADMIN_PAGE_SIZE, adminErrorText, hiddenParam, type AdminKind, type AdminPage, type HiddenFilter, type Me } from "@/lib/admin";

function errorText(caught: unknown): string {
  return caught instanceof AdminError ? adminErrorText(caught.status, caught.detail) : adminErrorText(null);
}

export type MeState = { status: "signedOut" } | { status: "checking" } | { status: "ready"; me: Me } | { status: "error"; message: string };

/** 로그인 토큰으로 /me 를 물어 관리자인지 봅니다. 서버가 꺼져 있으면 error. */
export function useMe(token: string | null): MeState {
  // 토큰마다 결과를 적어 두고, 지금 토큰의 것이 아니면 '확인 중'으로 봅니다(useConsent 와 같은 방법).
  const [result, setResult] = useState<{ token: string; state: MeState } | null>(null);

  useEffect(() => {
    if (!token) return;
    let alive = true;
    fetchMe(token)
      .then((me) => alive && setResult({ token, state: { status: "ready", me } }))
      .catch((caught) => alive && setResult({ token, state: { status: "error", message: errorText(caught) } }));
    return () => {
      alive = false;
    };
  }, [token]);

  if (!token) return { status: "signedOut" };
  return result?.token === token ? result.state : { status: "checking" };
}

type ListState<T> = { status: "loading" } | { status: "ready"; page: AdminPage<T> } | { status: "error"; message: string };

/** 관리자 표 하나(여행지 두 가지 · 사용자). 검색어 · 숨김 거르기 · 쪽이 바뀌면 다시 받습니다. */
export function useAdminTable<T>(kind: AdminKind | "users", token: string) {
  const [q, setQ] = useState("");
  const [hidden, setHidden] = useState<HiddenFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  // 받은 결과에 "어떤 조건으로 받았는지"를 함께 적어, 조건이 바뀌면 바로 '불러오는 중'으로 보이게 합니다.
  const key = `${kind}|${q}|${hidden}|${page}|${reloadKey}`;
  const [result, setResult] = useState<{ key: string; state: ListState<T> } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    const params = { q: q || undefined, hidden: kind === "users" ? undefined : hiddenParam(hidden), page, size: ADMIN_PAGE_SIZE };
    fetchAdminPage<T>(kind, params, token)
      .then((body) => alive && setResult({ key, state: { status: "ready", page: body } }))
      .catch((caught) => alive && setResult({ key, state: { status: "error", message: errorText(caught) } }));
    return () => {
      alive = false;
    };
  }, [kind, q, hidden, page, token, key]);

  const list: ListState<T> = result?.key === key ? result.state : { status: "loading" };

  const reload = useCallback(() => setReloadKey((n) => n + 1), []);

  /** 저장(추가 · 고치기 · 숨김 · 정지) 하나를 보내고, 되면 목록을 다시 받습니다. 성공하면 true. */
  const run = useCallback(
    async (send: () => Promise<unknown>) => {
      setSaving(true);
      setActionError(null);
      try {
        await send();
        reload();
        return true;
      } catch (caught) {
        setActionError(errorText(caught));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [reload],
  );

  const create = useCallback(
    (body: Record<string, unknown>) => run(() => createAdminItem(kind as AdminKind, body, token)),
    [kind, token, run],
  );
  const patch = useCallback(
    (id: number | string, body: Record<string, unknown>) => run(() => patchAdminItem(kind, id, body, token)),
    [kind, token, run],
  );

  return {
    list,
    q,
    hidden,
    page,
    saving,
    actionError,
    clearActionError: () => setActionError(null),
    // 검색어 · 거르기를 바꾸면 1쪽부터
    search: (text: string) => {
      setQ(text.trim());
      setPage(1);
    },
    filter: (next: HiddenFilter) => {
      setHidden(next);
      setPage(1);
    },
    goPage: setPage,
    reload,
    create,
    patch,
  };
}
