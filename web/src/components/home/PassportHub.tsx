// 홈 첫 칸: 여권 모양으로 안내 언어 고르기.
// 위는 여권 표지(제주 말 인사 "혼저옵서예!"), 아래는 입국 도장 면 — 우표 사진 위에 언어별 도장.
// 도장 색은 그 언어 화면의 대표색(data-theme)이라, 들어가기 전에 화면 색을 미리 보여 줍니다.
// 도장을 누르면 '쾅' 찍힌 뒤 넘어갑니다(StampLink).
import Image from "next/image";
import type { CSSProperties } from "react";
import { BRAND, HOME_HUB, LANG_CARDS } from "@/lib/brand";
import { FOREIGN_LANGS, LANG_META } from "@/lib/i18n/lang";
import { INTRO_SKIP_SCRIPT, stampDelayMs } from "@/lib/passportIntro";
import { PassportIntro } from "./PassportIntro";
import { StampLink } from "./StampLink";

// 손으로 찍은 듯 도장마다 기울기 · 모양을 조금씩 다르게
const STAMP_STYLE = [
  { tilt: "-10deg", round: true },
  { tilt: "6deg", round: false },
  { tilt: "-4deg", round: false },
  { tilt: "8deg", round: true },
];

// 표지 바탕 그림(꾸밈이라 읽기 도구에서는 건너뜀): 여권 보안 물결 무늬 + 금빛 한라산 문장
function CoverArt() {
  const waves = [40, 52, 64, 76, 196, 208, 220];
  return (
    <>
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        fill="none"
      >
        {waves.map((y) => (
          <path
            key={y}
            className="passport-guilloche"
            strokeWidth="0.8"
            d={`M-20 ${y} Q30 ${y - 28} 80 ${y} T180 ${y} T280 ${y} T380 ${y} T480 ${y}`}
          />
        ))}
      </svg>
      {/* 한라산 문장: 둥근 테 두 겹 + 능선 + 백록담. 휴대폰은 말풍선 오른쪽 빈자리, 넓은 화면은 오른쪽 위 */}
      <svg
        aria-hidden="true"
        viewBox="-50 -50 100 100"
        fill="none"
        stroke="currentColor"
        className="passport-gold absolute right-4 top-14 h-20 w-20 opacity-85 md:right-10 md:top-8 md:h-36 md:w-36 md:opacity-90"
      >
        <circle r="46" strokeWidth="1.5" />
        <circle r="38" strokeWidth="1" />
        <path d="M-30 14 Q-14 -18 0 -22 Q14 -18 30 14 Z" strokeWidth="1.5" />
        <path d="M-7 -17 Q0 -13 7 -17" strokeWidth="1.2" />
        <path d="M-34 22 L34 22" strokeWidth="1.2" />
      </svg>
    </>
  );
}

export function PassportHub() {
  return (
    <section aria-labelledby="langs-title" className="overflow-hidden rounded-card shadow-sm">
      <div className="passport-cover relative overflow-hidden">
        <CoverArt />
        <div className="relative space-y-3 px-5 py-6 md:px-8 md:py-8">
        <p className="passport-cover-line text-xs font-semibold tracking-widest">{HOME_HUB.coverLine}</p>
        <p className="passport-gold text-sm font-bold">
          {HOME_HUB.passportWord} · {BRAND.name}
        </p>
        <p
          lang="ko"
          className="inline-block rounded-2xl rounded-bl-sm bg-primary px-5 py-3 text-3xl font-extrabold md:text-4xl"
        >
          {HOME_HUB.hello}
        </p>
        <p className="passport-cover-line break-keep text-sm">{HOME_HUB.helloMeaning}</p>
        <h1 className="break-keep pt-2 text-xl font-bold md:text-2xl">{HOME_HUB.title}</h1>
        <p className="max-w-2xl break-keep text-sm text-white/80">{HOME_HUB.lead}</p>
        </div>
        <p
          aria-hidden="true"
          className="passport-mrz relative overflow-hidden whitespace-pre px-5 py-2 font-mono text-[11px] leading-relaxed tracking-[0.15em] md:px-8 md:text-xs"
        >
          {HOME_HUB.mrz.join("\n")}
        </p>
      </div>

      <div className="passport-page relative space-y-4 px-5 py-6 md:px-8">
        <h2 id="langs-title" className="text-xs font-semibold tracking-widest text-muted">
          {HOME_HUB.visasTitle}
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:gap-8">
          {FOREIGN_LANGS.map((lang, i) => {
            const card = LANG_CARDS[lang];
            const meta = LANG_META[lang];
            const stamp = STAMP_STYLE[i % STAMP_STYLE.length];
            return (
              <li key={lang} data-theme={lang}>
                <StampLink
                  href={meta.path}
                  className="group relative block aspect-4/3 overflow-hidden rounded-lg bg-ink text-white outline-offset-4 lg:aspect-16/10"
                >
                  <Image
                    src={card.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 600px, (min-width: 640px) 50vw, 100vw"
                    priority={i === 0}
                    className="postage-photo object-cover"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-transparent" aria-hidden="true" />
                  <span
                    lang={meta.htmlLang}
                    className={`ink-stamp absolute right-3 top-3 flex h-24 w-24 lg:right-5 lg:top-5 lg:h-36 lg:w-36 flex-col items-center justify-center text-center leading-tight ${
                      stamp.round ? "rounded-full" : "rounded-xl"
                    }`}
                    // --stamp-delay: 처음 온 사람에게 표지가 넘어간 뒤 도장이 하나씩 찍히는 순서(PassportIntro)
                    style={{ "--tilt": stamp.tilt, "--stamp-delay": `${stampDelayMs(i)}ms` } as CSSProperties}
                  >
                    <span className="text-sm font-extrabold lg:text-xl">{meta.native}</span>
                    <span className="text-xs font-semibold lg:text-base">{card.stamp}</span>
                    <span className="text-[10px] font-semibold tracking-wider lg:text-xs">JEJU</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 space-y-1 p-4 lg:p-6">
                    <span lang={meta.htmlLang} className="block text-lg font-bold lg:text-3xl">
                      {card.greeting}
                    </span>
                    <span className="block break-keep text-xs text-white/85 lg:text-sm">{card.who}</span>
                    <span lang={meta.htmlLang} className="sr-only">
                      {card.cta}
                    </span>
                  </span>
                </StampLink>
              </li>
            );
          })}
        </ul>
        {/* 처음 온 사람에게만 도장 면을 덮은 표지. 바로 뒤 짧은 글이 다시 온 사람에겐 그리기 전에 숨깁니다. */}
        <PassportIntro stampCount={FOREIGN_LANGS.length} />
        <script dangerouslySetInnerHTML={{ __html: INTRO_SKIP_SCRIPT }} />
      </div>
    </section>
  );
}
