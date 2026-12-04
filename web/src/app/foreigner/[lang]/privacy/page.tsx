// 언어별 개인정보 처리방침: /foreigner/en · zh · zht · ja /privacy (그 밖의 언어는 404)
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrivacyPolicy } from "@/components/foreigner/PrivacyPolicy";
import { FOREIGN_LANGS, isForeignLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export const dynamicParams = false;

export function generateStaticParams() {
  return FOREIGN_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isForeignLang(lang)) return {};
  const { privacy, header } = messagesFor(lang);
  return { title: { absolute: `${privacy.title} | ${header.brand}` } };
}

export default async function PrivacyLangPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isForeignLang(lang)) notFound();
  return <PrivacyPolicy lang={lang} />;
}
