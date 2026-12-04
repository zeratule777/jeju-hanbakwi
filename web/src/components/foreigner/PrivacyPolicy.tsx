// 개인정보 처리방침 화면(/foreigner/privacy · /foreigner/{en|zh|zht|ja}/privacy). 로그인 없이 언제든 봅니다.
// 글은 화면 언어의 privacy 묶음(원본 문서 docs/privacy.md). 서버를 부르지 않아 서버가 꺼져도 보입니다.
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { fillVersion } from "@/lib/consent";
import { LANG_META, type PageLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export function PrivacyPolicy({ lang }: { lang: PageLang }) {
  const t = messagesFor(lang).privacy;
  return (
    <article lang={LANG_META[lang].htmlLang} className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <header className="space-y-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-ink">
          <ShieldCheck size={26} className="text-primary" aria-hidden="true" />
          {t.title}
        </h1>
        <p className="text-sm text-muted">{fillVersion(t.version)}</p>
        <p className="break-keep rounded-card border border-dashed border-line bg-sand px-4 py-3 text-sm text-ink">{t.sample}</p>
      </header>

      {t.sections.map((section) => (
        <section key={section.title} className="space-y-2">
          <h2 className="font-bold text-ink">{section.title}</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
            {section.items.map((item) => (
              <li key={item} className="break-keep">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Link href={LANG_META[lang].path} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline">
        <ArrowLeft size={16} aria-hidden="true" />
        {t.back}
      </Link>
    </article>
  );
}
