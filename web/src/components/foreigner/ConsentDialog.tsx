"use client";

// 개인정보 수집 · 이용 동의 창: 구글로 처음 로그인한 뒤(지금 버전 동의가 없을 때) 화면 가운데 뜹니다.
// 필수 두 칸(수집 · 이용, 국외 이전)을 모두 골라야 '동의하고 계속'이 눌리고, '동의 안 함'은 로그아웃합니다.
// 전문(처리방침)은 새 탭으로 엽니다(창을 닫지 않고 읽고 돌아오게). 상태는 useConsent, 문구는 화면 언어의 privacy 묶음.
import { useState } from "react";
import { ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { canAgree, fillVersion } from "@/lib/consent";
import { LANG_META, type PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

type Props = {
  lang: PageLang;
  stale: boolean; // 화면의 동의서가 서버보다 옛것(409) — 새로 고침 안내
  saving: boolean;
  saveFailed: boolean;
  onAgree: () => void;
  onDecline: () => void;
};

export function ConsentDialog({ lang, stale, saving, saveFailed, onAgree, onDecline }: Props) {
  const t = messagesFor(lang).privacy;
  const [collect, setCollect] = useState(false);
  const [transfer, setTransfer] = useState(false);
  const ready = canAgree(collect, transfer, saving) && !stale;

  return (
    // m-0: 부모(ForeignerPage 의 space-y-12)가 주는 아래 여백 때문에 바탕이 화면 끝까지 덮지 못하던 것을 막음(폭 375 에서 하단 탭이 드러남)
    <div className="fixed inset-0 z-[60] m-0 flex items-end justify-center bg-black/50 md:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        className="flex max-h-[92dvh] w-full flex-col bg-surface md:max-w-lg md:rounded-card md:shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-line px-5 py-4">
          <ShieldCheck size={22} className="text-primary" aria-hidden="true" />
          <h2 id="consent-title" className="font-bold text-ink">
            {t.consent.title}
          </h2>
          <span className="ml-auto text-xs text-muted">{fillVersion(t.version)}</span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm">
          <p className="break-keep text-ink">{t.consent.lead}</p>
          <dl className="divide-y divide-line rounded-card border border-line">
            {t.consent.rows.map((row) => (
              <div key={row.label} className="grid gap-1 px-3 py-2 sm:grid-cols-[8rem_1fr] sm:gap-3">
                <dt className="font-semibold text-ink">{row.label}</dt>
                <dd className="break-keep text-muted">{row.value}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`${LANG_META[lang].path}/privacy`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary underline"
          >
            {t.consent.viewFull}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
          <div className="space-y-2">
            <label className="flex items-start gap-2 text-ink">
              <input type="checkbox" checked={collect} onChange={(e) => setCollect(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
              <span className="break-keep">{t.consent.agreeCollect}</span>
            </label>
            <label className="flex items-start gap-2 text-ink">
              <input type="checkbox" checked={transfer} onChange={(e) => setTransfer(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
              <span className="break-keep">{t.consent.agreeTransfer}</span>
            </label>
          </div>
          {(stale || saveFailed) && (
            <p role="alert" className="rounded-card border border-dashed border-line px-3 py-2 text-muted">
              {stale ? t.consent.stale : t.consent.failed}
            </p>
          )}
          <p className="text-xs text-muted">{t.sample}</p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
          <button type="button" onClick={onDecline} className="rounded-pill border border-line px-4 py-2 text-sm text-ink hover:bg-sand">
            {t.consent.decline}
          </button>
          <button
            type="button"
            onClick={onAgree}
            disabled={!ready}
            className="inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-40"
          >
            {saving && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
            {saving ? t.consent.saving : t.consent.agree}
          </button>
        </div>
      </div>
    </div>
  );
}
