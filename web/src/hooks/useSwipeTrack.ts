"use client";

// 가로로 넘겨 보는 카드 줄의 상태. 넘기기 자체는 브라우저의 scroll-snap 에 맡기고(손가락·트랙패드 그대로),
// 여기서는 '지금 몇 번째 카드인지'와 이전·다음 버튼으로 옮기는 일만 합니다.
import { useCallback, useEffect, useRef, useState } from "react";
import { atEnd, nearestIndex } from "@/lib/swipe";

export function useSwipeTrack(count: number, resetKey: string) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [end, setEnd] = useState(false);

  // 카드 한 칸 폭 = 두 번째 카드의 시작 위치 - 첫 카드의 시작 위치(간격까지 포함되게).
  const stride = useCallback(() => {
    const items = trackRef.current?.children;
    if (!items || items.length < 2) return trackRef.current?.clientWidth ?? 0;
    return (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft;
  }, []);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const reachedEnd = atEnd(track.scrollLeft, track.clientWidth, track.scrollWidth);
    // 넓은 화면에서는 마지막 카드가 왼쪽 끝까지 오지 못하므로, 끝에 닿으면 마지막 카드로 칩니다.
    setIndex(reachedEnd && track.scrollLeft > 0 ? count - 1 : nearestIndex(track.scrollLeft, stride(), count));
    setEnd(reachedEnd);
  }, [count, stride]);

  // 탭을 바꾸면 첫 카드로 돌아갑니다. 화면 폭이 바뀌면 끝 여부를 다시 셉니다.
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [resetKey, update]);

  const goTo = (i: number) => trackRef.current?.scrollTo({ left: i * stride(), behavior: "smooth" });

  return {
    trackRef,
    index,
    onScroll: update,
    canPrev: index > 0,
    canNext: !end,
    prev: () => goTo(Math.max(index - 1, 0)),
    next: () => goTo(Math.min(index + 1, count - 1)),
    goTo,
  };
}
