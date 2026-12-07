// 관리자 목록의 쪽 넘기기: 이전 · "2 / 4쪽" · 다음.
import { pageCount } from "@/lib/admin";
import { btnOutline } from "@/components/ui";

type Props = { page: number; total: number; size: number; onGo: (page: number) => void };

export function Pager({ page, total, size, onGo }: Props) {
  const last = pageCount(total, size);
  if (last <= 1) return null;
  return (
    <nav aria-label="쪽 넘기기" className="flex items-center justify-center gap-3">
      <button type="button" className={btnOutline} disabled={page <= 1} onClick={() => onGo(page - 1)}>
        이전
      </button>
      <span className="text-sm text-muted">
        {page} / {last}쪽
      </span>
      <button type="button" className={btnOutline} disabled={page >= last} onClick={() => onGo(page + 1)}>
        다음
      </button>
    </nav>
  );
}
