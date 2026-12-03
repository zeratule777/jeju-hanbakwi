// 로딩 · 빈 결과 — 모든 화면이 같은 모양으로 상태를 보여 주도록 모았습니다.
import { Loader2, SearchX, WifiOff } from "lucide-react";

/** 서버에 닿지 못해 화면에 함께 넣은 샘플을 보여 주는 중이라는 안내(오류 상태). */
export function OfflineNotice({ text = "서버에 연결하지 못해 화면에 함께 넣은 샘플을 보여 주고 있어요. 사진이 없거나 일부만 보일 수 있어요." }: { text?: string }) {
  return (
    <p role="status" className="flex items-start gap-2 rounded-card border border-dashed border-line bg-surface px-4 py-3 text-sm text-muted">
      <WifiOff size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
      {text}
    </p>
  );
}

export function Loading({ text = "불러오는 중이에요..." }: { text?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted">
      <Loader2 className="animate-spin" size={20} aria-hidden="true" />
      {text}
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <SearchX size={32} className="text-muted" aria-hidden="true" />
      <p className="font-semibold">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}
