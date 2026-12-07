"use client";

// 탐색: 검색어와 테마를 주소의 쿼리(?q=&theme=)와 항상 맞춥니다.
// → 새로고침하거나 주소를 공유해도 같은 화면이 나옵니다.
import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/SearchBar";
import { SpotCard } from "@/components/SpotCard";
import { Empty, Loading, OfflineNotice } from "@/components/States";
import { ThemeChips } from "@/components/ThemeChips";
import { useSpots } from "@/hooks/useSpots";
import { buildQuery } from "@/lib/format";
import { btnOutline } from "@/components/ui";
import { THEMES } from "@/lib/spots";

// useSearchParams 를 쓰는 화면은 Suspense 로 감싸야 빌드가 통과합니다.
export default function ExplorePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Explore />
    </Suspense>
  );
}

function Explore() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 1) 주소에서 현재 검색어와 테마를 읽습니다.
  const q = searchParams.get("q") ?? "";
  const theme = searchParams.get("theme") ?? "";

  // 2) 바꾸면 주소를 바꿉니다.
  function update(changes: Record<string, string>) {
    router.replace(`${pathname}${buildQuery({ q, theme, ...changes })}`, { scroll: false });
  }

  // 3) 검색어 · 테마로 서버가 거른 관광지를 20곳씩 받고, '더 보기'로 이어 받습니다(커서 방식). 서버가 꺼지면 내장 샘플 12곳.
  const list = useSpots({ q, theme });
  const { status, spots, source } = list;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold">탐색</h1>

      {/* key={q}: 주소의 q 가 바뀌면 입력창도 새로 만들어 글자를 맞춥니다 */}
      <SearchBar key={q} initial={q} onSearch={(text) => update({ q: text })} />

      <ThemeChips themes={THEMES} selected={theme} onSelect={(t) => update({ theme: t })} />

      {source === "sample" && <OfflineNotice />}

      {status === "loading" ? (
        <Loading />
      ) : spots.length === 0 ? (
        <Empty title="조건에 맞는 장소가 없어요" hint="검색어나 테마를 바꿔 보세요." />
      ) : (
        <>
          <p className="text-sm text-muted">
            총 {list.total}곳{list.nextCursor !== null && ` 중 ${spots.length}곳`}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {spots.map((spot) => (
              <SpotCard key={spot.id} spot={spot} />
            ))}
          </div>
          {list.nextCursor !== null && (
            <div className="flex flex-col items-center gap-2">
              {list.moreFailed && (
                <p role="alert" className="text-sm text-primary">
                  더 불러오지 못했어요. 다시 눌러 주세요.
                </p>
              )}
              <button type="button" className={btnOutline} disabled={list.loadingMore} onClick={list.loadMore}>
                {list.loadingMore ? "불러오는 중..." : "더 보기"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
