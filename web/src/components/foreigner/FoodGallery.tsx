"use client";

// 제주 향토 음식 10가지. 한 줄로 늘어놓으면 무엇부터 봐야 할지 몰라, 여행자가 묻는 세 가지에 차례로 답합니다.
//   1) 언제 먹지?        → '언제 먹나' 줄(아침 · 한 끼 · 함께 나눠 · 간식)
//   2) 내가 먹을 수 있을까? → 줄 안은 처음 먹기 쉬운 음식부터, 사진에 도전 단계
//   3) 피해야 할 게 들었나? → 카드의 표시(매움 · 날것 · 돼지고기 · 해산물)와 맨 위 '빼고 보기'
// 줄 나누기 · 빼기 계산은 lib/jejuFoods.ts 의 순수 함수(foodRows · isSkipped · toggleFlag)에 있습니다.
// 데이터는 화면에 함께 넣은 샘플이라(서버를 부르지 않음) 불러오는 중 · 오류 상태가 없습니다. 목록이 비면 '없음'을 보여 줍니다.
import { useState } from "react";
import { Gift, Soup, Sunrise, Users, type LucideIcon } from "lucide-react";
import { Empty } from "@/components/States";
import { FLAG_ICON, FoodCard } from "./FoodCard";
import { FoodPhotos } from "./FoodPhotos";
import { JEJU_FOODS, SKIPPABLE_FLAGS, foodRows, isSkipped, toggleFlag, type FoodFlag, type FoodWhen, type JejuFood } from "@/lib/jejuFoods";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

const WHEN_ICON: Record<FoodWhen, LucideIcon> = { morning: Sunrise, meal: Soup, share: Users, snack: Gift };

export function FoodGallery({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).foods;
  const [skipped, setSkipped] = useState<ReadonlySet<FoodFlag>>(new Set());
  // 사진 창에 띄울 음식(창은 칸 전체에 하나만 둡니다)
  const [photosOf, setPhotosOf] = useState<JejuFood | null>(null);
  if (JEJU_FOODS.length === 0) return <Empty title={t.title} />;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.skipLabel}>
          <span className="text-sm font-semibold text-ink">{t.skipLabel}</span>
          {SKIPPABLE_FLAGS.map((flag) => {
            const Icon = FLAG_ICON[flag];
            const on = skipped.has(flag);
            return (
              <button key={flag} type="button" aria-pressed={on} onClick={() => setSkipped((now) => toggleFlag(now, flag))} className={`inline-flex items-center rounded-pill border px-3 py-1 text-sm font-medium transition-colors ${on ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:border-primary"}`}>
                <Icon size={14} aria-hidden="true" className="mr-1" />
                <span className={on ? "line-through" : ""}>{t.flags[flag]}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted">{t.flagNote}</p>
      </div>

      {foodRows(JEJU_FOODS).map((row) => {
        const Icon = WHEN_ICON[row.when];
        const titleId = `foods-${row.when}`;
        const allSkipped = row.foods.every((food) => isSkipped(food, skipped));
        return (
          <section key={row.when} aria-labelledby={titleId} className="space-y-2">
            {/* 머리말은 한 줄(제목 + 작은 설명)로: 네 줄이 한 화면에 담기도록 높이를 아낍니다. */}
            <div className="flex flex-wrap items-baseline gap-x-2">
              <Icon size={18} className="shrink-0 self-center text-primary" aria-hidden="true" />
              <h3 id={titleId} className="break-keep text-base font-bold">
                {t.whens[row.when].title}
              </h3>
              <p className="break-keep text-xs text-muted">{t.whens[row.when].sub}</p>
            </div>
            {/* 폰에서는 옆으로 넘기는 한 줄, 넓은 화면에서는 칸으로 */}
            <ul aria-label={t.whens[row.when].title} className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3">
              {row.foods.map((food) => (
                <FoodCard key={food.id} food={food} lang={lang} t={t} skipped={isSkipped(food, skipped)} onShowPhotos={() => setPhotosOf(food)} />
              ))}
            </ul>
            {allSkipped && <p className="text-sm text-muted">{t.rowEmpty}</p>}
          </section>
        );
      })}
      <FoodPhotos food={photosOf} lang={lang} onClose={() => setPhotosOf(null)} />
    </div>
  );
}
