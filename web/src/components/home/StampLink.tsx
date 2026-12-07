"use client";

// 홈 언어 도장 링크: 누르면 안의 도장(.ink-stamp)이 '쾅' 찍힌 뒤 그 언어 화면으로 넘어갑니다.
// 넘어갈지 · 기다릴지는 lib/stampClick.ts 가 정하고, 움직임은 globals.css 의 [data-stamping] .ink-stamp 입니다.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { shouldPlayStamp, STAMP_NAV_DELAY_MS } from "@/lib/stampClick";

export function StampLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const router = useRouter();
  const [stamping, setStamping] = useState(false);

  return (
    <Link
      href={href}
      className={className}
      data-stamping={stamping ? "" : undefined}
      onClick={(event) => {
        if (stamping) {
          event.preventDefault(); // 찍히는 중에 또 누르면 한 번만 넘어가게
          return;
        }
        const { button, ctrlKey, metaKey, shiftKey, altKey } = event;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!shouldPlayStamp({ button, ctrlKey, metaKey, shiftKey, altKey, reducedMotion })) return;
        event.preventDefault();
        setStamping(true);
        window.setTimeout(() => router.push(href), STAMP_NAV_DELAY_MS);
      }}
    >
      {children}
    </Link>
  );
}
