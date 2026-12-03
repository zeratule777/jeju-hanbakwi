"use client";

// 탐색 · 상세 화면의 관광지 불러오기 상태. 서버(/spots, /spots/{id})에서 받아 옵니다.
// 서버가 꺼져 있으면 화면이 비지 않도록 내장 샘플 12건으로 바꿔 보여 주고, source 를 "sample" 로 알려
// 화면이 그 사실을 표시하게 합니다. (외국인 화면의 useForeignerSpots 와 같은 방식)
import { useEffect, useState } from "react";
import { fetchAllSpots, fetchSpot } from "@/lib/api";
import { getSpot, SPOTS } from "@/lib/spots";
import type { Spot } from "@/lib/types";

type Source = "server" | "sample";

type ListState =
  | { status: "loading"; spots: Spot[]; source: null }
  | { status: "ready"; spots: Spot[]; source: Source };

export function useSpots(): ListState {
  const [state, setState] = useState<ListState>({ status: "loading", spots: [], source: null });

  useEffect(() => {
    let alive = true; // 화면을 떠난 뒤 늦게 온 응답으로 상태를 바꾸지 않으려고
    fetchAllSpots()
      .then((spots) => alive && setState({ status: "ready", spots, source: "server" }))
      .catch(() => alive && setState({ status: "ready", spots: SPOTS, source: "sample" }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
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
