// 외국인 여행자 화면의 본문. 한국어(/foreigner)와 언어별 화면(/foreigner/en · zh · ja)이 같은 본문을 씁니다.
// 순서: 큰 사진 소개(+ 언어 바꾸기) → 이 나라 여행자에게 인기(외국어 화면만) → 체험(보여 주는 카드 · 지도) → 낮·밤 활동(지도) → 권역 그림 → 명소 사진 카드 → 향토 음식 사진 카드
// 여행자에게 바로 쓸모 있는 것만 둡니다. 만드는 사람에게 하는 말(불편 · 개선 아이디어 · 다음 단계)은 한국어 홈(/)에 있습니다.
// 조립만 합니다. 문구는 lib/i18n 의 화면 언어 문구, 계산은 lib/ 의 순수 함수에 있습니다.
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FoodGallery } from "./FoodGallery";
import { HeroCarousel } from "./HeroCarousel";
import { PopularPicks } from "./PopularPicks";
import { ShowCardDemo } from "./ShowCardDemo";
import { SpotGallery } from "./SpotGallery";
import { TimeActivities } from "./TimeActivities";
import { ZoneMap } from "./ZoneMap";
import { FOREIGN_LANGS, LANG_META, type PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";
import { POPULAR } from "@/lib/popularPicks";

export function ForeignerPage({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).page;
  const foods = messagesFor(lang).foods;
  // 한국어 견본은 여러 언어권을 함께 보여 주는 화면이라 '이 나라 여행자에게 인기'를 두지 않습니다.
  const popular = lang === "ko" ? null : POPULAR[lang];
  const jumps: [string, string][] = [
    ...(popular ? ([["#popular", popular.short]] as [string, string][]) : []),
    ["#demo", t.demoTitle],
    ["#time", t.timeShort],
    ["#zones", t.zonesShort],
    ["#spots", t.spotsShort],
    ["#foods", foods.short],
  ];

  return (
    // lang 을 감싸는 곳에 붙여, 이 아래 글자를 브라우저가 그 언어로 읽게 합니다(한글 이름에는 따로 lang="ko").
    // data-theme 은 언어별 바탕 · 강조색(globals.css). 한국어 견본은 기본 디자인 그대로라 붙이지 않습니다.
    <div lang={LANG_META[lang].htmlLang} data-theme={lang === "ko" ? undefined : lang} className="space-y-12">
      {lang !== "ko" && <div className="lang-backdrop" aria-hidden="true" />}
      {/* 소개: 화면 가득 큰 사진 위에 언어 바꾸기 + 제목 + 한 줄 소개 + 바로 가기 칩 */}
      <HeroCarousel lang={lang}>
        <div className="space-y-4">
          <nav aria-label={t.langSwitchLabel} className="flex flex-wrap gap-1.5">
            {FOREIGN_LANGS.map((key) => (
              <Link
                key={key}
                href={LANG_META[key].path}
                lang={LANG_META[key].htmlLang}
                aria-current={key === lang ? "page" : undefined}
                className={`rounded-pill px-3 py-1 text-xs font-semibold backdrop-blur ${
                  key === lang ? "bg-white text-ink" : "border border-white/40 bg-white/10 text-white hover:bg-white/25"
                }`}
              >
                {LANG_META[key].native}
              </Link>
            ))}
          </nav>
          <span className="inline-flex rounded-pill bg-primary px-3 py-1 text-xs font-semibold text-white">{t.kicker}</span>
          <h1 className="max-w-3xl break-keep text-3xl font-extrabold leading-tight drop-shadow md:text-5xl">{t.title}</h1>
          <p className="max-w-2xl break-keep text-white/90 drop-shadow md:text-lg">{t.lead}</p>
          {/* 좁은 화면에서는 한 줄로 두고 옆으로 밀어 보게 합니다(사진을 가리지 않게). */}
          <nav aria-label={t.jumpLabel} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:flex-wrap">
            {jumps.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="shrink-0 rounded-pill border border-white/40 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur hover:bg-white/25"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </HeroCarousel>

      {popular && lang !== "ko" && (
        <section id="popular" aria-labelledby="popular-title" className="scroll-mt-6 space-y-4">
          <div className="space-y-1">
            <h2 id="popular-title" className="text-xl font-bold">
              {popular.title}
            </h2>
            <p className="break-keep text-sm text-muted">{popular.lead}</p>
          </div>
          <PopularPicks lang={lang} />
        </section>
      )}

      <section id="demo" aria-labelledby="demo-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="demo-title" className="text-xl font-bold">{t.demoTitle}</h2>
          <p className="break-keep text-sm text-muted">{t.demoLead}</p>
        </div>
        <ShowCardDemo lang={lang} />
      </section>

      <section id="time" aria-labelledby="time-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="time-title" className="text-xl font-bold">{t.timeTitle}</h2>
          <p className="break-keep text-sm text-muted">{t.timeLead}</p>
        </div>
        <TimeActivities lang={lang} />
      </section>

      <section id="zones" aria-labelledby="zones-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="zones-title" className="text-xl font-bold">{t.zonesTitle}</h2>
          <p className="break-keep text-sm text-muted">{t.zonesLead}</p>
        </div>
        <ZoneMap lang={lang} />
      </section>

      <section id="spots" aria-labelledby="spots-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="spots-title" className="text-xl font-bold">{t.spotsTitle}</h2>
          <p className="break-keep text-sm text-muted">{t.spotsLead}</p>
        </div>
        <SpotGallery lang={lang} />
      </section>

      <section id="foods" aria-labelledby="foods-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="foods-title" className="text-xl font-bold">{foods.title}</h2>
          <p className="break-keep text-sm text-muted">{foods.lead}</p>
        </div>
        <FoodGallery lang={lang} />
      </section>

      {/* 마무리: 다른 언어로 보기(외국어 화면) · 탐색으로 가기(한국어 견본) */}
      <div className="flex justify-center">
        <Link href={t.backHref} className="inline-flex items-center gap-1.5 rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">
          {t.backLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
