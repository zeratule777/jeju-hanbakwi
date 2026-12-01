"use client";

// 아이디어 카드: 위의 탭으로 '언어 장벽'·'낯선 지리'를 고르고, 카드는 옆으로 한 장씩 넘겨 봅니다.
// 여섯 장을 한꺼번에 늘어놓으면 나열된 느낌이 강해서, 한 번에 한 갈래만 보이게 했습니다.
// 거르는 계산은 lib/foreignerIdeas.ts, 몇 번째 카드인지는 lib/swipe.ts 의 순수 함수에 맡깁니다.
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { chip } from "@/components/ui";
import { IdeaIcon } from "./IdeaIcon";
import { CATEGORY_LABEL, countByCategory, filterIdeas, type Idea, type IdeaCategory } from "@/lib/foreignerIdeas";
import { useSwipeTrack } from "@/hooks/useSwipeTrack";
import { FOREIGNER } from "@/lib/brand";

const TABS: IdeaCategory[] = ["language", "geography"];

const TONE: Record<IdeaCategory, { icon: string; dot: string; bar: string }> = {
  language: { icon: "bg-primary/10 text-primary", dot: "bg-primary", bar: "bg-primary" },
  geography: { icon: "bg-secondary/10 text-secondary", dot: "bg-secondary", bar: "bg-secondary" },
};

const arrowButton =
  "flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink hover:border-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line";

export function IdeaBoard({ ideas }: { ideas: Idea[] }) {
  const [tab, setTab] = useState<IdeaCategory>("language");
  const counts = countByCategory(ideas);
  const shown = filterIdeas(ideas, tab);
  const { trackRef, ...swipe } = useSwipeTrack(shown.length, tab);
  const tone = TONE[tab];

  return (
    <div className="space-y-4">
      <p className="break-keep text-sm text-muted">{FOREIGNER.ideasLead}</p>

      <div className="flex items-center justify-between gap-3">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="tablist" aria-label="아이디어 분류">
          {TABS.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`idea-tab-${key}`}
              aria-selected={tab === key}
              aria-controls="idea-panel"
              onClick={() => setTab(key)}
              className={chip(tab === key)}
            >
              {CATEGORY_LABEL[key]} {counts[key]}
            </button>
          ))}
        </div>
        {/* 넓은 화면에서는 손가락 대신 버튼으로 넘깁니다. 좁은 화면은 밀어서 넘기면 되므로 숨깁니다. */}
        {shown.length > 1 && (
          <div className="hidden shrink-0 gap-2 md:flex">
            <button type="button" onClick={swipe.prev} disabled={!swipe.canPrev} aria-label="이전 아이디어" className={arrowButton}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={swipe.next} disabled={!swipe.canNext} aria-label="다음 아이디어" className={arrowButton}>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div id="idea-panel" role="tabpanel" aria-labelledby={`idea-tab-${tab}`}>
        {shown.length === 0 ? (
          <p className="rounded-card border border-dashed border-line bg-surface p-8 text-center text-muted">{FOREIGNER.ideasEmpty}</p>
        ) : (
          <>
            <ul
              ref={trackRef}
              onScroll={swipe.onScroll}
              aria-roledescription="carousel"
              className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2"
            >
              {shown.map((idea, i) => (
                <li
                  key={idea.id}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} / ${shown.length}`}
                  className="relative flex shrink-0 basis-[85%] snap-start flex-col overflow-hidden rounded-card border border-line bg-surface p-5 shadow-sm sm:basis-[60%] lg:basis-[40%]"
                >
                  <span className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`} aria-hidden="true" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${tone.icon}`}>
                        <IdeaIcon name={idea.icon} />
                      </span>
                      <h3 className="break-keep text-lg font-bold leading-snug">{idea.title}</h3>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">
                      {i + 1} / {shown.length}
                    </span>
                  </div>
                  <p className="mt-4 break-keep text-sm text-muted">
                    <span className="font-semibold text-ink">불편 · </span>
                    {idea.problem}
                  </p>
                  <p className="mt-2 break-keep text-sm">
                    <span className="font-semibold text-primary">해결 · </span>
                    {idea.solution}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
                    {idea.how.map((line) => (
                      <li key={line} className="flex gap-2 break-keep">
                        <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>

            {/* 몇 번째 카드인지 알려 주는 점. 누르면 그 카드로 갑니다. */}
            {shown.length > 1 && (
              <div className="mt-3 flex justify-center gap-2">
                {shown.map((idea, i) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => swipe.goTo(i)}
                    aria-label={`${i + 1}번째 아이디어로`}
                    aria-current={swipe.index === i}
                    className={`h-2 rounded-full transition-all ${swipe.index === i ? `w-6 ${tone.dot}` : "w-2 bg-line"}`}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
