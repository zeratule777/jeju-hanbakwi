"use client";

// 외국인 여행자용 명소 불러오기 상태. 서버(/foreigner-spots)에서 받아 옵니다.
// 서버가 꺼져 있거나 배포 환경에 서버가 없을 때는 화면이 비지 않도록 내장 샘플(같은 20곳)로 바꿔 보여 주고,
// source 를 "sample" 로 알려 화면이 그 사실을 표시하게 합니다.
import { useEffect, useState } from "react";
import { fetchForeignerSpots } from "@/lib/api";
import { FOREIGNER_SPOTS, sampleAsDto } from "@/lib/foreignerSpots";
import type { ForeignerSpotDto } from "@/lib/types";

type State =
  | { status: "loading"; spots: ForeignerSpotDto[]; source: null }
  | { status: "ready"; spots: ForeignerSpotDto[]; source: "server" | "sample" };

export function useForeignerSpots(): State {
  const [state, setState] = useState<State>({ status: "loading", spots: [], source: null });

  useEffect(() => {
    let alive = true; // 화면을 떠난 뒤 늦게 온 응답으로 상태를 바꾸지 않으려고
    fetchForeignerSpots()
      .then((spots) => alive && setState({ status: "ready", spots, source: "server" }))
      .catch(() => alive && setState({ status: "ready", spots: sampleAsDto(FOREIGNER_SPOTS), source: "sample" }));
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
