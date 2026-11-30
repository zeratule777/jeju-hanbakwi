import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `${BRAND.name} - ${BRAND.tagline}`, template: `%s | ${BRAND.name}` },
  description: BRAND.description,
};

export const viewport: Viewport = { themeColor: "#F26B1D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 글꼴. 불러오지 못하면 globals.css 의 시스템 글꼴로 대체됩니다. */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      {/* overflow-x-clip: 화면 폭 가득한 사진(w-screen)이 세로 스크롤바 폭만큼 옆으로 넘치지 않게 */}
      <body className="min-h-screen overflow-x-clip antialiased">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-6xl items-center px-4">
            {/* 다른 화면에서도 서비스 이름을 누르면 홈으로 돌아오게 합니다. */}
            <Link href="/" className="text-lg font-extrabold text-primary">
              {BRAND.name}
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6">{children}</main>
      </body>
    </html>
  );
}
