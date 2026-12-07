"use client";

// 사이트를 새로 열 때마다(탭마다) 입국 도장 면을 덮은 여권 표지. 잠시 뒤 왼쪽으로 넘어가고, 그 사이 도장이 차례로 찍힙니다(globals.css).
// 이 탭에서 이미 본 사람 · 동작 줄이기는 바로 뒤 짧은 글(INTRO_SKIP_SCRIPT)이 그리기 전에 숨기고, 여기서도 곧바로 치웁니다.
// 누르면 기다리지 않고 바로 열립니다.
import { useEffect, useState } from "react";
import { BRAND, HOME_HUB } from "@/lib/brand";
import {
  INTRO_SEEN_KEY,
  INTRO_WAIT_MS,
  introDoneMs,
  shouldPlayIntro,
} from "@/lib/passportIntro";

type Phase = "closed" | "opening" | "done";

export function PassportIntro({ stampCount }: { stampCount: number }) {
  const [phase, setPhase] = useState<Phase>("closed");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_SEEN_KEY) !== null;
    } catch {
      seen = true; // 저장소를 못 쓰면 매번 보이지 않게 건너뜀
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 건너뛸 때도 타이머로(효과 안에서 바로 상태를 바꾸면 다시 그리기가 이어집니다). 이미 data-skip 으로 숨어 있어 보이지 않습니다.
    const play = shouldPlayIntro({ seen, reducedMotion });
    const open = window.setTimeout(() => setPhase(play ? "opening" : "done"), play ? INTRO_WAIT_MS : 0);
    const done = window.setTimeout(() => setPhase("done"), INTRO_WAIT_MS + introDoneMs(stampCount));
    return () => {
      window.clearTimeout(open);
      window.clearTimeout(done);
    };
  }, [stampCount]);

  // 다 열리면(또는 건너뛰면) 이 탭에서는 다시 보이지 않게 남깁니다(새 탭에서는 다시 보임).
  useEffect(() => {
    if (phase !== "done") return;
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // 저장소를 못 써도 화면은 그대로 씁니다.
    }
  }, [phase]);

  if (phase === "done") return null;
  return (
    <div
      aria-hidden="true"
      suppressHydrationWarning // 그리기 전 짧은 글이 data-skip 을 붙일 수 있습니다
      onClick={() => setPhase("done")}
      className={`passport-intro passport-cover cursor-pointer ${phase === "opening" ? "is-open" : ""}`}
    >
      <div className="flex flex-col items-center gap-4 px-6 pt-16 text-center md:pt-24">
        <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor" className="passport-gold h-28 w-28 md:h-36 md:w-36">
          <circle r="46" strokeWidth="1.5" />
          <circle r="38" strokeWidth="1" />
          <path d="M-30 14 Q-14 -18 0 -22 Q14 -18 30 14 Z" strokeWidth="1.5" />
          <path d="M-7 -17 Q0 -13 7 -17" strokeWidth="1.2" />
          <path d="M-34 22 L34 22" strokeWidth="1.2" />
        </svg>
        <p className="passport-gold text-sm font-bold tracking-widest">{HOME_HUB.passportWord}</p>
        <p className="passport-gold text-2xl font-extrabold">{BRAND.name}</p>
      </div>
    </div>
  );
}
