// 언어별 외국인 여행자 화면: /foreigner/en · /foreigner/zh(간체) · /foreigner/zht(번체) · /foreigner/ja
// 네 주소만 미리 만들어 두고(generateStaticParams), 그 밖의 주소(/foreigner/fr 등)는 404 로 보냅니다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForeignerPage } from "@/components/foreigner/ForeignerPage";
import { FOREIGN_LANGS, isForeignLang } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

export const dynamicParams = false;

export function generateStaticParams() {
  return FOREIGN_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isForeignLang(lang)) return {};
  const { page, header } = messagesFor(lang);
  // 탭 제목 끝의 서비스 이름도 그 언어로(기본 틀 "%s | 제주 한 바퀴" 대신)
  return { title: { absolute: `${page.metaTitle} | ${header.brand}` }, description: page.lead };
}

export default async function ForeignerLangPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isForeignLang(lang)) notFound();
  return <ForeignerPage lang={lang} />;
}
