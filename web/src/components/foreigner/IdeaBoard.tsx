"use client";

// 아이디어 카드 목록. 위의 칩으로 '언어 장벽'·'낯선 지리'만 골라 볼 수 있습니다.
// 거르는 계산은 lib/foreignerIdeas.ts 의 순수 함수에 맡깁니다(화면 없이 테스트하려고).
import { useState } from "react";
import { chip } from "@/components/ui";
import { IdeaIcon } from "./IdeaIcon";
import { CATEGORY_LABEL, countByCategory, filterIdeas, type Idea, type IdeaFilter } from "@/lib/foreignerIdeas";
import { FOREIGNER } from "@/lib/brand";

const FILTERS: IdeaFilter[] = ["all", "language", "geography"];

export function IdeaBoard({ ideas }: { ideas: Idea[] }) {
  const [filter, setFilter] = useState<IdeaFilter>("all");
  const counts = countByCategory(ideas);
  const shown = filterIdeas(ideas, filter);

  return (
    <div className="space-y-4">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="아이디어 분류">
        {FILTERS.map((key) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={chip(filter === key)}>
            {CATEGORY_LABEL[key]} {counts[key]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface p-8 text-center text-muted">{FOREIGNER.ideasEmpty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((idea) => (
            <li key={idea.id} className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    idea.category === "language" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
                  }`}
                >
                  <IdeaIcon name={idea.icon} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-muted">{CATEGORY_LABEL[idea.category]}</p>
                  <h3 className="font-bold">{idea.title}</h3>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">
                <span className="font-semibold text-ink">불편 · </span>
                {idea.problem}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-semibold text-primary">해결 · </span>
                {idea.solution}
              </p>
              <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
                {idea.how.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
