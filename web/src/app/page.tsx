// 홈: 여권 모양으로 안내 언어 고르기(PassportHub — 표지 인사 + 입국 도장) → 외국인 여행자가 겪는 불편 → 개선 아이디어 → 다음 단계 (아래 셋은 한국어)
// 불편 · 아이디어 · 다음 단계는 서비스를 만드는 사람(심사 · 수업)에게 하는 말이라 여행자 화면이 아니라 여기에 둡니다.
// 도장(우표 사진)을 누르면 그 언어로 된 외국인 여행자 화면(/foreigner/en · zh · zht · ja)으로 갑니다.
// 예전 홈의 검색 · 테마 찾기는 '탐색'(/explore) 메뉴에 그대로 있습니다. 바탕은 감귤 무늬(.home-backdrop).
import Link from "next/link";
import { Languages, Map } from "lucide-react";
import { IdeaBoard } from "@/components/foreigner/IdeaBoard";
import { CATEGORY_LABEL, IDEAS, NEXT_STEPS, PAINS, type IdeaCategory } from "@/lib/foreignerIdeas";
import { LANG_META } from "@/lib/i18n/lang";
import { FOREIGNER, HOME_HUB } from "@/lib/brand";
import { PassportHub } from "@/components/home/PassportHub";

const PAIN_GROUPS: { category: IdeaCategory; icon: typeof Languages; tone: string }[] = [
  { category: "language", icon: Languages, tone: "bg-primary/10 text-primary" },
  { category: "geography", icon: Map, tone: "bg-secondary/10 text-secondary" },
];

export default function HomePage() {
  return (
    <div className="home-page space-y-12">
      {/* 홈 전체에 깔리는 감귤 무늬 바탕 (globals.css 의 .home-backdrop) */}
      <div className="home-backdrop" aria-hidden="true" />
      <div className="space-y-3 pt-2">
        <PassportHub />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p className="max-w-3xl break-keep">{HOME_HUB.statNote}</p>
          <Link href={LANG_META.ko.path} className="font-semibold text-secondary hover:underline">
            {HOME_HUB.koreanSample}
          </Link>
        </div>
      </div>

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
