import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서 제목은 이 layout 에서 정합니다. 검색 엔진에는 싣지 않습니다.
export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
