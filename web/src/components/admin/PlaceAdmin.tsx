"use client";

// 여행지 관리 한 표(탐색 관광지 spots · 외국인 명소 foreigner-spots): 검색 · 숨김 거르기 · 쪽, 추가 · 고치기 · 숨김 · 되돌리기.
// 지우기 단추는 없습니다. 찜 · 일정이 그곳을 가리키고 있어, 되돌릴 수 있는 숨김으로 대신합니다.
import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Empty, Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, chip } from "@/components/ui";
import { useAdminTable } from "@/hooks/useAdmin";
import { fieldsOf, rowName, type AdminForeignerSpot, type AdminKind, type AdminSpot, type HiddenFilter } from "@/lib/admin";
import { AdminForm } from "./AdminForm";
import { AiHelper } from "./AiHelper";

type Row = AdminSpot | AdminForeignerSpot;
type Editing = { mode: "create" } | { mode: "edit"; row: Row } | null;

const FILTERS: { value: HiddenFilter; label: string }[] = [
  { value: "all", label: "전부" },
  { value: "shown", label: "보이는 곳" },
  { value: "hidden", label: "숨긴 곳" },
];

export function PlaceAdmin({ kind, token }: { kind: AdminKind; token: string }) {
  const table = useAdminTable<Row>(kind, token);
  const [editing, setEditing] = useState<Editing>(null);
  const list = table.list;
  const label = kind === "spots" ? "관광지" : "명소";

  function open(next: Editing) {
    table.clearActionError();
    setEditing(next);
  }

  async function save(body: Record<string, unknown>) {
    if (!editing) return;
    const ok = editing.mode === "create" ? await table.create(body) : await table.patch(editing.row.id, body);
    if (ok) setEditing(null);
  }

  async function toggleHidden(row: Row) {
    const hiding = !row.hidden;
    if (hiding && !window.confirm(`'${rowName(kind, row)}' 을(를) 숨길까요? 일반 화면에서 빠지고, 언제든 되돌릴 수 있어요.`)) return;
    await table.patch(row.id, { hidden: hiding });
  }

  return (
    <section className="space-y-4">
      {/* AI 가 만든 수정안을 적용하면 표를 처음부터 다시 받습니다(추가된 줄의 자리를 몰라서). */}
      <AiHelper kind={kind} token={token} onApplied={table.reload} />
      <SearchBar
        onSearch={table.search}
        label={`${label} 검색`}
        placeholder={kind === "spots" ? "이름이나 한 줄 소개로 찾기" : "한글 · 영어 이름이나 slug 로 찾기"}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="숨김 거르기" className="flex gap-2">
          {FILTERS.map((f) => (
            <button key={f.value} type="button" aria-pressed={table.hidden === f.value} className={chip(table.hidden === f.value)} onClick={() => table.filter(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
        <button type="button" className={btnPrimary} onClick={() => open({ mode: "create" })}>
          <Plus size={16} aria-hidden="true" /> 새 {label}
        </button>
      </div>

      {editing && (
        <AdminForm
          // 고를 때마다 입력 칸을 새로 만듭니다(앞에서 고친 글자가 남지 않게).
          key={editing.mode === "edit" ? editing.row.id : "new"}
          title={editing.mode === "create" ? `새 ${label} 추가` : `${rowName(kind, editing.row)} 고치기`}
          fields={fieldsOf(kind)}
          row={editing.mode === "edit" ? (editing.row as unknown as Record<string, unknown>) : null}
          saving={table.saving}
          error={table.actionError}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      {!editing && table.actionError && (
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
        <Empty title={`조건에 맞는 ${label}가 없어요`} hint="검색어나 거르기를 바꿔 보세요." />
      ) : (
        <>
          <p className="text-sm text-muted">{list.items.length}곳 불러옴{list.nextCursor !== null && " · 아래에 더 있어요"}</p>
          <ul className={`${card} divide-y divide-line`}>
            {list.items.map((row) => (
              <li key={row.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${row.hidden ? "bg-sand" : ""}`}>
                <span className="w-10 text-sm text-muted">#{row.id}</span>
                <div className="min-w-[12rem] flex-1">
                  <p className={`truncate font-semibold ${row.hidden ? "text-muted line-through" : ""}`}>{rowName(kind, row)}</p>
                  <p className="text-sm text-muted">
                    {row.area} · {"category" in row ? row.category : row.kind}
                    {"source" in row && row.source === "admin" && " · 관리자가 추가"}
                    {row.hidden && " · 숨김"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className={btnOutline} onClick={() => open({ mode: "edit", row })}>
                    <Pencil size={14} aria-hidden="true" /> 고치기
                  </button>
                  <button type="button" className={btnOutline} disabled={table.saving} onClick={() => toggleHidden(row)}>
                    {row.hidden ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                    {row.hidden ? "되돌리기" : "숨기기"}
                  </button>
                </div>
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
