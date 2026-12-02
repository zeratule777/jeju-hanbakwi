"use client";

// 제주 향토 음식 10가지를 사진 카드로 보여 줍니다(명소 사진 카드와 같은 모양).
// 카드에는 식당에서 보여 줄 한글 이름을 크게, 그 언어로 '소리 나는 대로' 적은 이름을 작게 둡니다.
// 뜻을 옮긴 이름(몸국 → body soup)은 오히려 헷갈리게 해서, 무엇으로 만든 음식인지는 사진을 누르면 나오는 '주요 재료'로 알려 줍니다.
// 데이터는 화면에 함께 넣은 샘플이라(서버를 부르지 않음) 불러오는 중 · 오류 상태가 없습니다. 목록이 비면 '없음'을 보여 줍니다.
import { useState } from "react";
import { RotateCcw, UtensilsCrossed } from "lucide-react";
import { Empty } from "@/components/States";
import { LocalNames } from "./LocalNames";
import { JEJU_FOODS, foodIngredients, photoCredit, type JejuFood } from "@/lib/jejuFoods";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor, type ForeignerMessages } from "@/lib/i18n/messages";

function FoodCard({ food, lang, t }: { food: JejuFood; lang: PageLang; t: ForeignerMessages["foods"] }) {
  // 사진 ↔ 재료를 카드마다 따로 뒤집습니다(여러 음식을 나란히 비교할 수 있게).
  const [open, setOpen] = useState(false);
  const listId = `food-${food.id}-ingredients`;

  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={listId}
        className="group relative block aspect-4/3 w-full overflow-hidden text-left"
      >
        <img src={food.photo.src} alt={`${food.ko} (${food.sounds.en})`} loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-0.5 text-xs font-semibold text-ink backdrop-blur">
          {t.kinds[food.kind]}
        </span>

        {open ? (
          // 재료는 사진 위에 덮어 보여 줍니다. 글자가 사진 위에서도 읽히도록 바탕을 진하게.
          <span id={listId} className="absolute inset-0 flex flex-col justify-center gap-2 bg-ink/85 p-5 text-white">
            <span className="text-sm font-bold text-white/80">{t.ingredients}</span>
            <span className="flex flex-col gap-1">
              {foodIngredients(food, lang).map((item) => (
                <span key={item} className="break-keep text-base font-semibold leading-snug">
                  · {item}
                </span>
              ))}
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-white/70">
              <RotateCcw size={12} aria-hidden="true" />
              {t.backToPhoto}
            </span>
          </span>
        ) : (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-pill bg-ink/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur group-hover:bg-ink/85">
            <UtensilsCrossed size={12} aria-hidden="true" />
            {t.tapHint}
          </span>
        )}
      </button>

      {/* 사진 출처: CC BY · CC BY-SA 는 저작자 표시가 의무입니다. */}
      <p className="truncate px-4 pt-1.5 text-[11px] text-muted">
        {t.photo}:{" "}
        <a href={food.photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">
          {photoCredit(food.photo)}
        </a>
      </p>

      <div className="flex flex-col gap-0.5 p-4 pt-2">
        <h3 lang="ko" className="break-keep text-2xl font-bold leading-snug">
          {food.ko}
        </h3>
        <div aria-label={t.sound}>
          <LocalNames item={food.sounds} lang={lang} className="text-sm font-medium text-secondary" />
        </div>
      </div>
    </li>
  );
}

export function FoodGallery({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).foods;
  if (JEJU_FOODS.length === 0) return <Empty title={t.title} />;

  return (
    <ul aria-label={t.listLabel} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {JEJU_FOODS.map((food) => (
        <FoodCard key={food.id} food={food} lang={lang} t={t} />
      ))}
    </ul>
  );
}
