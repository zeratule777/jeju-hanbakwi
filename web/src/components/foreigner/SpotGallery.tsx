"use client";

// 자세히 보기 창 맨 위의 사진 갤러리: 큰 사진 줄(손가락으로 넘김) · 좌우 버튼 · "2 / 6" · 작은 사진 줄 · 지금 사진의 출처.
// 넘기기는 브라우저의 가로 스크롤(scroll-snap)에 맡겨, 손가락 움직임을 따로 계산하지 않습니다.
// 갤러리 사진 중 공공누리 제3유형은 '변경 금지'라 자르지 않고 어두운 바탕에 통째로(object-contain) 보여 줍니다.
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { nearestIndex } from "@/lib/swipe";
import { stepIndex, type GalleryItem } from "@/lib/spotGallery";

type Labels = { prev: string; next: string; photo: string };

export function SpotGallery({ items, title, tags, labels }: { items: GalleryItem[]; title: string; tags: string[]; labels: Labels }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // 사진이 없으면 지금처럼 테마 색 대체 그림.
  if (items.length === 0) return <SpotImage imageUrl={null} title={title} tags={tags} className="aspect-video w-full" />;

  const many = items.length > 1;
  const current = items[Math.min(index, items.length - 1)];

  function goTo(next: number) {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  }

  return (
    <div>
      <div
        className="relative bg-ink"
        // 키보드: 사진 줄에 초점이 있을 때 ← → 로 넘깁니다.
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") goTo(stepIndex(index, -1, items.length));
          if (event.key === "ArrowRight") goTo(stepIndex(index, 1, items.length));
        }}
      >
        <div
          ref={strip}
          tabIndex={many ? 0 : -1}
          aria-label={title}
          onScroll={(event) => setIndex(nearestIndex(event.currentTarget.scrollLeft, event.currentTarget.clientWidth, items.length))}
          className="flex aspect-video w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
        >
          {items.map((item, i) => (
            <img
              key={item.src}
              src={item.src}
              alt={many ? `${title} — ${labels.photo} ${i + 1} / ${items.length}` : title}
              loading={i === 0 ? "eager" : "lazy"}
              className="h-full w-full shrink-0 snap-center object-contain"
            />
          ))}
        </div>
        {many && (
          <>
            <button
              type="button"
              onClick={() => goTo(stepIndex(index, -1, items.length))}
              disabled={index === 0}
              aria-label={labels.prev}
              className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-white hover:bg-ink/80 disabled:opacity-0"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(stepIndex(index, 1, items.length))}
              disabled={index === items.length - 1}
              aria-label={labels.next}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink/60 text-white hover:bg-ink/80 disabled:opacity-0"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-2 right-2 rounded-pill bg-ink/70 px-2 py-0.5 text-xs font-semibold text-white" aria-live="polite">
              {index + 1} / {items.length}
            </span>
          </>
        )}
      </div>

      {many && (
        // 작은 사진 줄: 누르면 그 사진으로. 지금 사진은 테두리로 표시합니다.
        <ul className="flex gap-1.5 overflow-x-auto px-5 pt-2 [scrollbar-width:none]">
          {items.map((item, i) => (
            <li key={item.src} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${labels.photo} ${i + 1}`}
                aria-current={i === index}
                className={`block h-12 w-16 overflow-hidden rounded-md border-2 ${i === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                {/* 작은 사진도 자르지 않습니다(제3유형 변경 금지) */}
                <img src={item.src} alt="" loading="lazy" className="h-full w-full bg-ink object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* 사진 출처: 지금 보이는 사진의 것. 공공누리 · CC BY 는 출처 표시가 의무입니다. */}
      {current.credit && (
        <p className="truncate px-5 pt-1.5 text-[11px] text-muted">
          {labels.photo}:{" "}
          {current.sourceUrl ? (
            <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">
              {current.credit}
            </a>
          ) : (
            current.credit
          )}
        </p>
      )}
    </div>
  );
}
