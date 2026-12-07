"use client";

// 구역 머리의 '입국 도장' 아이콘. 화면에 처음 들어올 때 한 번 '쾅' 찍힙니다(.is-stamping, globals.css).
// 아이콘은 서버 화면이 그려서 children 으로 넘깁니다(아이콘 함수는 서버 → 브라우저 컴포넌트로 못 넘김).
// 처음부터 보이게 그려 두고 움직임만 더하므로, 스크립트가 늦거나 "동작 줄이기"를 켜도 도장은 그대로 보입니다.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stampFor, stampStyle } from "@/lib/sectionStamps";

export function SectionStamp({ sectionId, children }: { sectionId: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [stamping, setStamping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStamping(true);
          observer.disconnect(); // 한 번만
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`section-stamp flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${stamping ? "is-stamping" : ""}`}
      style={stampStyle(stampFor(sectionId)) as CSSProperties}
    >
      {children}
    </span>
  );
}
