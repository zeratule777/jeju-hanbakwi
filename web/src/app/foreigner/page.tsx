// 외국인 여행자 불편 개선 아이디어 화면: 큰 사진 소개 → 불편 → 아이디어 → 체험(지도) → 낮·밤 활동(지도) → 권역 그림 → 명소 사진 카드 → 다음 단계
// 홈과 같은 토큰(감귤 오렌지 · 바다 틸 · 16px 카드 · 알약 칩)으로 조립만 합니다.
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Languages, Map } from "lucide-react";
import { HeroCarousel } from "@/components/foreigner/HeroCarousel";
import { IdeaBoard } from "@/components/foreigner/IdeaBoard";
import { ShowCardDemo } from "@/components/foreigner/ShowCardDemo";
import { SpotGallery } from "@/components/foreigner/SpotGallery";
import { TimeActivities } from "@/components/foreigner/TimeActivities";
import { ZoneMap } from "@/components/foreigner/ZoneMap";
import { CATEGORY_LABEL, IDEAS, NEXT_STEPS, PAINS, type IdeaCategory } from "@/lib/foreignerIdeas";
import { FOREIGNER } from "@/lib/brand";

export const metadata: Metadata = { title: FOREIGNER.homeCardTitle, description: FOREIGNER.lead };

const PAIN_GROUPS: { category: IdeaCategory; icon: typeof Languages; tone: string }[] = [
  { category: "language", icon: Languages, tone: "bg-primary/10 text-primary" },
  { category: "geography", icon: Map, tone: "bg-secondary/10 text-secondary" },
];

export default function ForeignerPage() {
  return (
    <div className="space-y-12">
      {/* 소개: 화면 가득 큰 사진 위에 제목 + 한 줄 소개 + 바로 가기 칩 */}
      <HeroCarousel>
        <div className="space-y-4">
          <span className="inline-flex rounded-pill bg-primary px-3 py-1 text-xs font-semibold text-white">{FOREIGNER.kicker}</span>
          <h1 className="max-w-3xl break-keep text-3xl font-extrabold leading-tight drop-shadow md:text-5xl">{FOREIGNER.title}</h1>
          <p className="max-w-2xl break-keep text-white/90 drop-shadow md:text-lg">{FOREIGNER.lead}</p>
          {/* 좁은 화면에서는 한 줄로 두고 옆으로 밀어 보게 합니다(사진을 가리지 않게). */}
          <nav aria-label="바로 가기" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:flex-wrap">
            {[
              ["#pains", FOREIGNER.painsTitle],
              ["#ideas", FOREIGNER.ideasTitle],
              ["#demo", FOREIGNER.demoTitle],
              ["#time", FOREIGNER.timeShort],
              ["#zones", FOREIGNER.zonesShort],
              ["#spots", FOREIGNER.spotsShort],
            ].map(([href, label]) => (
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

      <section id="pains" aria-labelledby="pains-title" className="scroll-mt-6 space-y-4">
        <h2 id="pains-title" className="text-xl font-bold">{FOREIGNER.painsTitle}</h2>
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
        <h2 id="ideas-title" className="text-xl font-bold">{FOREIGNER.ideasTitle}</h2>
        <IdeaBoard ideas={IDEAS} />
      </section>

      <section id="demo" aria-labelledby="demo-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="demo-title" className="text-xl font-bold">{FOREIGNER.demoTitle}</h2>
          <p className="break-keep text-sm text-muted">{FOREIGNER.demoLead}</p>
        </div>
        <ShowCardDemo />
      </section>

      <section id="time" aria-labelledby="time-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="time-title" className="text-xl font-bold">{FOREIGNER.timeTitle}</h2>
          <p className="break-keep text-sm text-muted">{FOREIGNER.timeLead}</p>
        </div>
        <TimeActivities />
      </section>

      <section id="zones" aria-labelledby="zones-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="zones-title" className="text-xl font-bold">{FOREIGNER.zonesTitle}</h2>
          <p className="break-keep text-sm text-muted">{FOREIGNER.zonesLead}</p>
        </div>
        <ZoneMap />
      </section>

      <section id="spots" aria-labelledby="spots-title" className="scroll-mt-6 space-y-4">
        <div className="space-y-1">
          <h2 id="spots-title" className="text-xl font-bold">{FOREIGNER.spotsTitle}</h2>
          <p className="break-keep text-sm text-muted">{FOREIGNER.spotsLead}</p>
        </div>
        <SpotGallery />
      </section>

      {/* 다음 단계: 홈의 'AI에게 일정 맡기기' 안내 카드와 같은 주황 바탕 */}
      <section aria-labelledby="next-title" className="space-y-4 rounded-card bg-primary/10 p-5 md:p-8">
        <h2 id="next-title" className="text-xl font-bold">{FOREIGNER.nextTitle}</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {NEXT_STEPS.map((item) => (
            <li key={item.step} className="rounded-card bg-surface p-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{item.step}</span>
              <p className="mt-3 font-semibold">{item.title}</p>
              <p className="mt-1 break-keep text-sm text-muted">{item.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/explore" className="inline-flex items-center gap-1.5 rounded-pill bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark">
          {FOREIGNER.backHome}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
