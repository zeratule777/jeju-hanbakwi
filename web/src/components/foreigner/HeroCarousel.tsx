"use client";

// 화면 폭 가득 큰 사진을 깔고 그 위에 제목을 얹는 첫머리(비짓제주의 배치를 참고, 사진·문구는 우리 것).
// 사진은 부드럽게 바뀌고, 아래 막대에서 이전·멈춤·다음으로 직접 넘길 수 있습니다.
// 제목·소개 글은 page 가 children 으로 넘겨줍니다. 사진 위 한 줄 · 버튼 이름은 화면 언어(lang)를 따릅니다.
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCarousel } from "@/hooks/useCarousel";
import { HERO_SLIDES, slideCounter, slidesStartingAt } from "@/lib/heroSlides";
import { LocalNames } from "./LocalNames";
import { LANG_META, type PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

const roundButton = "flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/25";

export function HeroCarousel({ children, lang }: { children: React.ReactNode; lang: PageLang }) {
  const t = messagesFor(lang).hero;
  // 언어마다 첫 사진을 다르게(English 는 서쪽 바다, 日本語 는 성산일출봉 …)
  const slides = slidesStartingAt(HERO_SLIDES, LANG_META[lang].heroFirst);
  const carousel = useCarousel(slides.length);
  const slide = slides[carousel.index];

  return (
    // 본문 폭(max-w-6xl) 밖으로 꺼내 화면 가로 전체를 덮습니다. 머리글 아래 여백(-mt-6)도 없앱니다.
    <section
      aria-roledescription="carousel"
      aria-label={t.label}
      className="relative left-1/2 -mt-6 h-[72vh] max-h-[760px] min-h-[480px] w-screen -translate-x-1/2 overflow-hidden bg-ink"
    >
      {slides.map((item, i) => (
        <Image
          key={item.src}
          src={item.src}
          alt={t.alt(lang === "ko" ? item.ko : `${item[lang]} (${item.ko})`)}
          fill
          sizes="100vw"
          quality={85}
          priority={i === 0}
          aria-hidden={i !== carousel.index}
          className={`object-cover brightness-108 saturate-112 transition-opacity duration-1000 ${i === carousel.index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {/* 사진 전체를 덮으면 화면이 어두워 보여, 글이 놓이는 아래쪽만 어둡게 하고 위는 사진 그대로 둡니다 */}
      <div className="absolute inset-0 bg-linear-to-t from-ink/70 via-ink/30 via-45% to-transparent to-75%" aria-hidden="true" />
      {/* 밝은 하늘 위의 언어 칩 · 사진 출처가 묻히지 않도록 맨 위만 얇게 */}
      <div className="absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-ink/35 to-transparent" aria-hidden="true" />

      {/* 어둡게 한 띠 밖(밝은 하늘 · 흰 파도)에 걸친 글자도 읽히도록 옅은 그림자를 줍니다 */}
      <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end px-4 pb-28 text-white text-shadow-md text-shadow-ink/55 md:pb-32">{children}</div>

      {/* 아래 막대: 지금 사진 설명 · 넘기기 · 사진 출처 */}
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl items-end justify-between gap-4 px-4 pb-5 text-white text-shadow-sm text-shadow-ink/45">
        <div className="min-w-0" aria-live="polite">
          <p className="line-clamp-2 break-keep text-sm font-semibold leading-snug md:text-base">{t.lines[slide.src] ?? slide.line}</p>
          <p className="flex gap-2 truncate text-xs text-white/75">
            <span lang="ko">{slide.ko}</span>
            <LocalNames item={slide} lang={lang} as="span" />
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={carousel.prev} aria-label={t.prev} className={roundButton}>
            <ChevronLeft size={18} />
          </button>
          <span className="w-12 text-center text-sm tabular-nums">{slideCounter(carousel.index, slides.length)}</span>
          {carousel.canPlay && (
            <button type="button" onClick={carousel.togglePause} aria-label={carousel.playing ? t.pause : t.play} className={roundButton}>
              {carousel.playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
          <button type="button" onClick={carousel.next} aria-label={t.next} className={roundButton}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <a
        href={slide.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-3 top-3 max-w-[70%] truncate rounded-pill bg-ink/50 px-2.5 py-1 text-[11px] text-white/85 hover:text-white"
      >
        {t.photo}: {slide.credit}
      </a>
    </section>
  );
}
