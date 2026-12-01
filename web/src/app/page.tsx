// 홈: 안내 언어 고르기(English · 简体中文 · 繁體中文 · 日本語) → 외국인 여행자가 겪는 불편 → 개선 아이디어 → 다음 단계 (아래 셋은 한국어)
// 불편 · 아이디어 · 다음 단계는 서비스를 만드는 사람(심사 · 수업)에게 하는 말이라 여행자 화면이 아니라 여기에 둡니다.
// 언어 카드를 누르면 그 언어로 된 외국인 여행자 화면(/foreigner/en · zh · zht · ja)으로 갑니다.
// 예전 홈의 검색 · 테마 찾기는 '탐색'(/explore) 메뉴에 그대로 있습니다. 바탕은 감귤 무늬(.home-backdrop).
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Languages, Map } from "lucide-react";
import { IdeaBoard } from "@/components/foreigner/IdeaBoard";
import { CATEGORY_LABEL, IDEAS, NEXT_STEPS, PAINS, type IdeaCategory } from "@/lib/foreignerIdeas";
import { FOREIGN_LANGS, LANG_META } from "@/lib/i18n/lang";
import { FOREIGNER, HOME_HUB, LANG_CARDS } from "@/lib/brand";

const PAIN_GROUPS: { category: IdeaCategory; icon: typeof Languages; tone: string }[] = [
  { category: "language", icon: Languages, tone: "bg-primary/10 text-primary" },
  { category: "geography", icon: Map, tone: "bg-secondary/10 text-secondary" },
];

export default function HomePage() {
  return (
    <div className="home-page space-y-12">
      {/* 홈 전체에 깔리는 감귤 무늬 바탕 (globals.css 의 .home-backdrop) */}
      <div className="home-backdrop" aria-hidden="true" />
      <section aria-labelledby="langs-title" className="space-y-5 pt-2">
        <div className="space-y-2">
          <span className="inline-flex rounded-pill bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{HOME_HUB.kicker}</span>
          <h1 className="break-keep text-3xl font-extrabold md:text-4xl">{HOME_HUB.title}</h1>
          <p className="max-w-2xl break-keep text-muted">{HOME_HUB.lead}</p>
        </div>

        <h2 id="langs-title" className="sr-only">
          {HOME_HUB.langsTitle}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FOREIGN_LANGS.map((lang, i) => {
            const card = LANG_CARDS[lang];
            const meta = LANG_META[lang];
            return (
              <li key={lang}>
                <Link
                  href={meta.path}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-card bg-ink text-white shadow-sm outline-offset-4 lg:h-80"
                >
                  <Image
                    src={card.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    priority={i === 0}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/40 to-transparent" aria-hidden="true" />
                  <span className="relative space-y-1.5 p-5">
                    <span lang={meta.htmlLang} className="block text-3xl font-extrabold">
                      {meta.native}
                    </span>
                    <span lang={meta.htmlLang} className="block text-lg font-semibold text-white/95">
                      {card.greeting}
                    </span>
                    <span className="block break-keep text-sm text-white/80">{card.who}</span>
                    <span
                      lang={meta.htmlLang}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-sm font-semibold group-hover:bg-primary-dark"
                    >
                      {card.cta}
                      <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p className="max-w-3xl break-keep">{HOME_HUB.statNote}</p>
          <Link href={LANG_META.ko.path} className="font-semibold text-secondary hover:underline">
            {HOME_HUB.koreanSample}
          </Link>
        </div>
      </section>

      <section id="pains" aria-labelledby="pains-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="pains-title" className="text-xl font-bold">
            {FOREIGNER.painsTitle}
          </h2>
          <p className="break-keep text-sm text-muted">{HOME_HUB.painsLead}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {PAIN_GROUPS.map(({ category, icon: Icon, tone }) => (
            <div key={category} className="rounded-card border border-line bg-surface p-5 shadow-sm">
              <h3 className="flex items-center gap-2 font-bold">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${tone}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                {CATEGORY_LABEL[category]}
              </h3>
              <ul className="mt-4 divide-y divide-line">
                {PAINS.filter((pain) => pain.category === category).map((pain) => (
                  <li key={pain.title} className="py-3">
                    <p className="font-semibold">{pain.title}</p>
                    <p className="mt-1 break-keep text-sm text-muted">{pain.situation}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="ideas" aria-labelledby="ideas-title" className="scroll-mt-6 space-y-4">
        <h2 id="ideas-title" className="text-xl font-bold">
          {FOREIGNER.ideasTitle}
        </h2>
        <IdeaBoard ideas={IDEAS} />
      </section>

      {/* 다음 단계: 주황 바탕 안내 카드 */}
      <section aria-labelledby="next-title" className="space-y-4 rounded-card bg-primary/10 p-5 md:p-8">
        <h2 id="next-title" className="text-xl font-bold">
          {FOREIGNER.nextTitle}
        </h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {NEXT_STEPS.map((item) => (
            <li key={item.step} className="rounded-card bg-surface p-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{item.step}</span>
              <p className="mt-3 font-semibold">{item.title}</p>
              <p className="mt-1 break-keep text-sm text-muted">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
