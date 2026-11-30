"use client";

// 큰 사진 넘기기 상태. 몇 초마다 저절로 넘기되, 멈춤 버튼으로 세울 수 있습니다.
// 기기에서 '동작 줄이기'를 켠 사람에게는 처음부터 저절로 넘기지 않습니다(접근성).
import { useEffect, useState, useSyncExternalStore } from "react";
import { stepIndex } from "@/lib/heroSlides";

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduce(onChange: () => void) {
  const media = window.matchMedia(REDUCE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
const prefersReduce = () => window.matchMedia(REDUCE_QUERY).matches;

export function useCarousel(count: number, intervalMs = 6000) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(subscribeReduce, prefersReduce, () => true);
  const playing = !paused && !reduceMotion && count > 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex((i) => stepIndex(i, count, 1)), intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, count, intervalMs]);

  return {
    index,
    playing,
    canPlay: !reduceMotion && count > 1,
    next: () => setIndex((i) => stepIndex(i, count, 1)),
    prev: () => setIndex((i) => stepIndex(i, count, -1)),
    goTo: (i: number) => setIndex(i),
    togglePause: () => setPaused((p) => !p),
  };
}
