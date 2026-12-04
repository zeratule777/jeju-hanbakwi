"use client";

// 향토 음식 카드 하나. 네 줄(언제 먹나)이 폰 한 화면에 가깝게 담기도록, 큰 사진을 위에 두지 않고
// 왼쪽에 사진 · 오른쪽에 글을 두는 가로형 카드로 만듭니다(예전 4:3 큰 사진은 카드 하나가 화면 반을 차지).
// 사진 폭은 폰 160 · 넓은 화면 208px — 음식이 알아볼 만큼 크되 4 권역 사진보다는 작게(글 칸이 좁아지지 않는 선).
//   오른쪽: 도전 단계(●○○) · 식당에서 보여 줄 한글 이름(크게) · 소리 나는 대로 · 먹기 전에 알아 둘 표시 · 사진 출처
// 뜻을 옮긴 이름(몸국 → body soup)은 오히려 헷갈리게 해서, 무엇으로 만든 음식인지는 사진을 누르면 카드 위에 덮이는 '주요 재료'로 알려 줍니다.
// 사진이 더 있는 음식은 사진 왼쪽 위 '사진 n장' 단추로 사진 창(FoodPhotos)을 엽니다 — 사진 누르기(재료)와 따로.
// '빼고 보기'에 걸린 카드는 숨기지 않고 흐리게만 해서 "이런 음식도 있구나"는 남깁니다.
import { useState } from "react";
import { Fish, Flame, Ham, Images, Leaf, RotateCcw, Snowflake, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { LocalNames } from "./LocalNames";
import { foodIngredients, photoCredit, type FoodFlag, type JejuFood } from "@/lib/jejuFoods";
import type { PageLang } from "@/lib/i18n/lang";
import type { ForeignerMessages } from "@/lib/i18n/messages";

export const FLAG_ICON: Record<FoodFlag, LucideIcon> = { spicy: Flame, raw: Snowflake, pork: Ham, seafood: Fish, noMeat: Leaf };

/** 도전 단계 점 세 개(채운 만큼 어려움) */
function LevelDots({ level }: { level: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`h-1.5 w-1.5 rounded-full ${n <= level ? "bg-primary" : "bg-line"}`} />
      ))}
    </span>
  );
}

export function FoodCard({
  food,
  lang,
  t,
  skipped,
  onShowPhotos,
}: {
  food: JejuFood;
  lang: PageLang;
  t: ForeignerMessages["foods"];
  skipped: boolean;
  onShowPhotos: () => void;
}) {
  // 사진 ↔ 재료를 카드마다 따로 뒤집습니다(여러 음식을 나란히 비교할 수 있게).
  const [open, setOpen] = useState(false);
  const listId = `food-${food.id}-ingredients`;
  const photoCount = 1 + (food.gallery?.length ?? 0);

  return (
    <li
      data-skipped={skipped || undefined}
      className={`relative flex min-h-36 sm:min-h-40 w-[85%] shrink-0 snap-start overflow-hidden rounded-card border border-line bg-surface shadow-sm transition-opacity duration-200 sm:w-auto ${skipped ? "opacity-35" : ""}`}
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${food.ko} — ${t.tapHint}`}
        className="group relative w-40 shrink-0 self-stretch overflow-hidden sm:w-52"
      >
        <img src={food.photo.src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-white group-hover:bg-ink/85" aria-hidden="true">
          <UtensilsCrossed size={12} />
        </span>
      </button>
      {photoCount > 1 && (
        // 사진 버튼 안에 넣으면 버튼 속 버튼이 되어, 카드(li) 기준으로 사진 왼쪽 위에 따로 띄웁니다.
        <button
          type="button"
          onClick={onShowPhotos}
          aria-label={`${food.ko} — ${t.morePhotos} (${photoCount})`}
          className="absolute left-1.5 top-1.5 inline-flex h-8 items-center gap-1 rounded-pill bg-ink/70 px-2.5 text-xs font-semibold text-white hover:bg-ink/85"
        >
          <Images size={13} aria-hidden="true" />
          {photoCount}
        </button>
      )}

      <div className="flex min-w-0 flex-1 flex-col px-3 py-2">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
          <LevelDots level={food.level} />
          <span>
            <span className="sr-only">{t.levelLabel}: </span>
            {t.levels[food.level]}
          </span>
          {skipped && <span className="ml-auto rounded-pill bg-ink/80 px-2 text-white">{t.skipped}</span>}
        </p>
        <h3 lang="ko" className="break-keep text-lg font-bold leading-tight">
          {food.ko}
        </h3>
        <div aria-label={t.sound}>
          <LocalNames item={food.sounds} lang={lang} className="text-xs font-medium text-secondary" />
        </div>
        <ul className="mt-0.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-muted">
          {food.flags.map((flag) => {
            const Icon = FLAG_ICON[flag];
            return (
              <li key={flag} className="inline-flex items-center gap-0.5">
                <Icon size={12} aria-hidden="true" />
                {t.flags[flag]}
              </li>
            );
          })}
        </ul>
        {/* 사진 출처: CC BY · CC BY-SA 는 저작자 표시가 의무입니다. */}
        <p className="mt-auto truncate pt-0.5 text-[10px] text-muted">
          {t.photo}:{" "}
          <a href={food.photo.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink hover:underline">
            {photoCredit(food.photo)}
          </a>
        </p>
      </div>

      {open && (
        // 재료는 카드 전체를 덮어 보여 줍니다(작은 사진 위에는 글자가 들어가지 않아서). 누르면 다시 카드로.
        <button
          type="button"
          id={listId}
          onClick={() => setOpen(false)}
          className="absolute inset-0 flex flex-col justify-center gap-1 bg-ink/90 px-4 py-3 text-left text-white"
        >
          <span className="text-xs font-bold text-white/75">
            {t.kinds[food.kind]} · {t.ingredients}
          </span>
          <span className="break-keep text-sm font-semibold leading-snug">{foodIngredients(food, lang).join(" · ")}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-white/70">
            <RotateCcw size={11} aria-hidden="true" />
            {t.backToPhoto}
          </span>
        </button>
      )}
    </li>
  );
}
