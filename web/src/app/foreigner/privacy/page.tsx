// 개인정보 처리방침 — 한국어(/foreigner/privacy). 언어별은 /foreigner/{en|zh|zht|ja}/privacy.
import type { Metadata } from "next";
import { PrivacyPolicy } from "@/components/foreigner/PrivacyPolicy";
import { messagesFor } from "@/lib/i18n/messages";

export const metadata: Metadata = { title: messagesFor("ko").privacy.title };

export default function PrivacyKoreanPage() {
  return <PrivacyPolicy lang="ko" />;
}
