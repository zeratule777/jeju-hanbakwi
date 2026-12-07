"use client";

// 탐색 · 상세 화면의 관광지 불러오기 상태. 서버(/spots, /spots/{id})에서 받아 옵니다.
// 서버가 꺼져 있으면 화면이 비지 않도록 내장 샘플 12건으로 바꿔 보여 주고, source 를 "sample" 로 알려
// 화면이 그 사실을 표시하게 합니다. (외국인 화면의 useForeignerSpots 와 같은 방식)
import { useCallback, useEffect, useState } from "react";
import { fetchSpot, fetchSpotPage } from "@/lib/api";
import { appendPage } from "@/lib/paging";
import { findSpots, getSpot, SPOTS } from "@/lib/spots";
import type { Spot } from "@/lib/types";

type Source = "server" | "sample";

type ListState =
  | { status: "loading"; spots: Spot[]; source: null; total: null; nextCursor: null }
  | { status: "ready"; spots: Spot[]; source: Source; total: number; nextCursor: number | null };

const LOADING: ListState = { status: "loading", spots: [], source: null, total: null, nextCursor: null };

/**
 * 탐색 목록: 검색어 · 테마를 서버(/spots)에 보내 거른 첫 묶음을 받고, loadMore 로 next_cursor 다음 묶음을 이어 붙입니다.
 * 조건이 바뀌면 처음부터 다시 받습니다. 서버가 꺼져 있으면 내장 샘플을 화면에서 걸러 보여 줍니다(더 보기 없음).
 */
export function useSpots({ q, theme }: { q: string; theme: string }) {
  const key = `${q}|${theme}`;
  // 받은 결과에 조건을 함께 적어, 조건이 바뀌면 바로 '불러오는 중'으로 보이게 합니다(늦게 온 옛 응답도 버림).
  const [result, setResult] = useState<{ key: string; state: ListState } | null>(null);
  const [more, setMore] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    let alive = true; // 화면을 떠난 뒤 늦게 온 응답으로 상태를 바꾸지 않으려고
    fetchSpotPage({ q, theme }, null)
      .then((page) => {
        if (!alive) return;
        const { items, nextCursor } = appendPage([], page);
        setResult({ key, state: { status: "ready", spots: items, source: "server", total: page.total ?? items.length, nextCursor } });
        setMore("idle");
      })
      .catch(() => {
        if (!alive) return;
        const spots = findSpots({ q, theme }, SPOTS);
        setResult({ key, state: { status: "ready", spots, source: "sample", total: spots.length, nextCursor: null } });
      });
    return () => {
      alive = false;
    };
  }, [q, theme, key]);

  const state = result?.key === key ? result.state : LOADING;

  /** '더 보기': 다음 묶음을 받아 뒤에 붙입니다. 실패하면 목록은 그대로 두고 moreFailed 로 알립니다. */
  const loadMore = useCallback(async () => {
    if (state.status !== "ready" || state.nextCursor === null || more === "loading") return;
    const forKey = key;
    setMore("loading");
    try {
      const page = await fetchSpotPage({ q, theme }, state.nextCursor);
      setResult((prev) => {
        if (prev?.key !== forKey || prev.state.status !== "ready") return prev; // 그사이 조건이 바뀌었으면 버림
        return { key: forKey, state: { ...prev.state, spots: appendPage(prev.state.spots, page).items, nextCursor: page.next_cursor } };
      });
      setMore("idle");
    } catch {
      setMore("error");
    }
  }, [state, more, key, q, theme]);

  return { ...state, loadingMore: more === "loading", moreFailed: more === "error", loadMore };
}

type OneState =
  | { status: "loading"; spot: null; source: null }
  | { status: "ready"; spot: Spot | null; source: Source }; // spot 이 null 이면 '찾을 수 없음'

export function useSpot(id: string): OneState {
  // 받은 결과가 어느 번호의 것인지 함께 기억합니다. 번호가 바뀌면(다른 장소로 이동) 새 결과가 올 때까지 '불러오는 중'.
  const [result, setResult] = useState<{ id: string; spot: Spot | null; source: Source } | null>(null);

  useEffect(() => {
    let alive = true;
    fetchSpot(id)
      .then((spot) => alive && setResult({ id, spot, source: "server" }))
      .catch(() => alive && setResult({ id, spot: getSpot(id) ?? null, source: "sample" }));
    return () => {
      alive = false;
    };
  }, [id]);

  if (!result || result.id !== id) return { status: "loading", spot: null, source: null };
  return { status: "ready", spot: result.spot, source: result.source };
}
