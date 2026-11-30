// 첫 화면: 인사 + 한 줄 소개 + 검색바 → 테마 칩 → 외국인 여행자 아이디어 안내
import { SearchBar } from "@/components/SearchBar";
import { ThemeChips } from "@/components/ThemeChips";
import Link from "next/link";
import { ArrowRight, Languages } from "lucide-react";
import { BRAND, FOREIGNER } from "@/lib/brand";

const THEMES = ["바다", "오름", "숲", "폭포", "카페", "드라이브"];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="space-y-4 pt-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">{BRAND.greeting}</h1>
        <p className="text-muted">{BRAND.description}</p>
        <SearchBar />
      </section>

      <section aria-label="테마" className="space-y-3">
        <h2 className="text-lg font-bold">테마로 찾기</h2>
        <ThemeChips themes={THEMES} />
      </section>

      {/* 외국인 여행자 아이디어 화면으로 가는 안내 카드 */}
      <section className="flex flex-col gap-4 rounded-card bg-secondary/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 font-bold">
            <Languages size={20} className="text-secondary" aria-hidden="true" />
            {FOREIGNER.homeCardTitle}
          </h2>
          <p className="break-keep text-sm text-muted">{FOREIGNER.homeCardBody}</p>
        </div>
        <Link
          href="/foreigner"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-pill bg-secondary px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 sm:self-auto"
        >
          {FOREIGNER.homeCardButton}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
