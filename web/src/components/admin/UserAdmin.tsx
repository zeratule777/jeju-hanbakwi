"use client";

// 사용자 관리: 이메일 검색 · 쪽, 이용 정지 · 해제. 지우기는 없습니다(챗봇 기록 · 동의 기록이 사용자를 가리키므로).
import { Ban, RotateCcw } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Empty, Loading } from "@/components/States";
import { btnOutline, card } from "@/components/ui";
import { useAdminTable } from "@/hooks/useAdmin";
import type { AdminUser } from "@/lib/admin";

export function UserAdmin({ token, myId }: { token: string; myId: string }) {
  const table = useAdminTable<AdminUser>("users", token);
  const list = table.list;

  async function toggle(user: AdminUser) {
    const suspending = !user.suspended;
    if (suspending && !window.confirm(`${user.email ?? user.id} 계정을 이용 정지할까요? 챗봇을 쓸 수 없게 되고, 언제든 풀 수 있어요.`)) return;
    await table.patch(user.id, { suspended: suspending });
  }

  return (
    <section className="space-y-4">
      <SearchBar onSearch={table.search} label="사용자 검색" placeholder="이메일 일부로 찾기 (예: gmail)" />

      {table.actionError && (
        <p role="alert" className="text-sm font-semibold text-primary">
          {table.actionError}
        </p>
      )}

      {list.status === "loading" ? (
        <Loading />
      ) : list.status === "error" ? (
        <div className={`${card} space-y-3 p-5 text-center`}>
          <p role="alert">{list.message}</p>
          <button type="button" className={btnOutline} onClick={table.reload}>
            다시 불러오기
          </button>
        </div>
      ) : list.items.length === 0 ? (
        <Empty title="조건에 맞는 사용자가 없어요" hint="검색어를 바꿔 보세요." />
      ) : (
        <>
          <p className="text-sm text-muted">{list.items.length}명 불러옴 (최근 가입 순){list.nextCursor !== null && " · 아래에 더 있어요"}</p>
          <ul className={`${card} divide-y divide-line`}>
            {list.items.map((user) => (
              <li key={user.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${user.suspended ? "bg-sand" : ""}`}>
                <div className="min-w-[12rem] flex-1">
                  <p className="truncate font-semibold">
                    {user.email ?? "(이메일 없음)"}
                    {user.id === myId && <span className="ml-2 text-sm font-normal text-muted">나</span>}
                  </p>
                  <p className="text-sm text-muted">
                    가입 {new Date(user.created_at).toLocaleDateString("ko-KR")} · 챗봇 {user.chat_count}번
                    {user.suspended && <span className="font-semibold text-primary"> · 이용 정지</span>}
                  </p>
                </div>
                {/* 자기 자신은 정지할 수 없습니다(서버도 400 으로 막음) */}
                {user.id !== myId && (
                  <button type="button" className={btnOutline} disabled={table.saving} onClick={() => toggle(user)}>
                    {user.suspended ? <RotateCcw size={14} aria-hidden="true" /> : <Ban size={14} aria-hidden="true" />}
                    {user.suspended ? "정지 풀기" : "이용 정지"}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {list.nextCursor !== null && (
            <div className="flex flex-col items-center gap-2">
              {list.more === "error" && (
                <p role="alert" className="text-sm text-primary">
                  더 불러오지 못했어요. 다시 눌러 주세요.
                </p>
              )}
              <button type="button" className={btnOutline} disabled={list.more === "loading"} onClick={table.loadMore}>
                {list.more === "loading" ? "불러오는 중..." : "더 보기"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
