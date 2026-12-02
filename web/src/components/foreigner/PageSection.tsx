// 여행자 화면의 한 섹션: 머리말(아이콘 배지 · 큰 제목 · 강조색 짧은 막대 · 설명) + 본문.
// 제목과 회색 설명만 있으면 본문 카드 사이에 묻혀 섹션이 어디서 시작하는지 잘 안 보여서,
// 화면을 빠르게 내릴 때도 아이콘만 보고 알아보도록 배지를 두고, 제목은 검정 대신 그 화면의 강조색(진한 쪽)으로 칠합니다.
// 색은 primary · primary-dark 토큰이라 언어마다(data-theme) 바탕에 맞는 강조색을 따라갑니다(대비는 theme.test.ts 가 확인). 앱의 SectionTitle 과 같은 모양입니다.
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function PageSection({
  id,
  icon: Icon,
  title,
  lead,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="scroll-mt-6 space-y-5">
      <div className="flex items-start gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm" aria-hidden="true">
          <Icon size={22} />
        </span>
        <div className="min-w-0 space-y-2">
          <h2 id={titleId} className="break-keep text-2xl font-extrabold leading-tight text-primary-dark md:text-[1.75rem]">
            {title}
          </h2>
          <span className="block h-1 w-10 rounded-pill bg-primary" aria-hidden="true" />
          <p className="break-keep text-sm text-muted md:text-base">{lead}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
