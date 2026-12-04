"use client";

// 음식 카드의 '사진 n장' 단추를 누르면 열리는 사진 창. 명소 자세히 보기 창과 같은 <dialog> · 갤러리 부품(SpotGallery)을 씁니다.
// 카드 사진을 누르면 재료가 덮이는 동작은 그대로 두고(카드끼리 재료를 나란히 비교하는 쓰임), 사진 더 보기만 따로 엽니다.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { LocalNames } from "./LocalNames";
import { SpotGallery } from "./SpotGallery";
import { foodGalleryItems, type JejuFood } from "@/lib/jejuFoods";
import type { PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export function FoodPhotos({ food, lang, onClose }: { food: JejuFood | null; lang: PageLang; onClose: () => void }) {
  const all = messagesFor(lang);
  const ref = useRef<HTMLDialogElement>(null);

  // food 가 생기면 창을 열고, 없어지면 닫습니다(열고 닫기는 부르는 쪽 상태 하나로).
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (food && !dialog.open) dialog.showModal();
    if (!food && dialog.open) dialog.close();
  }, [food]);

  return (
    <dialog
      ref={ref}
      aria-label={food ? `${food.ko} · ${all.foods.morePhotos}` : all.foods.morePhotos}
      onClose={onClose}
      // 창 바깥(어두운 바탕)을 누르면 닫습니다.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-y-auto rounded-t-card bg-surface text-ink shadow-xl backdrop:bg-ink/60 sm:my-auto sm:max-w-lg sm:rounded-card"
    >
      {food && (
        <div className="relative pb-4">
          {/* key: 다른 음식을 열면 첫 사진부터 */}
          <SpotGallery
            key={food.id}
            items={foodGalleryItems(food)}
            title={food.ko}
            tags={[food.kind]}
            labels={{ prev: all.hero.prev, next: all.hero.next, photo: all.foods.photo }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={all.spots.close}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/70 text-white backdrop-blur hover:bg-ink/85"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <div className="px-5 pt-2">
            <h3 lang="ko" className="break-keep text-2xl font-bold leading-snug">
              {food.ko}
            </h3>
            <LocalNames item={food.sounds} lang={lang} className="text-sm font-medium text-secondary" />
          </div>
        </div>
      )}
    </dialog>
  );
}
