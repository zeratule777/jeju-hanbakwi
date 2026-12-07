"use client";

// 넓은 화면: 위쪽 메뉴 / 768px 미만: 아래쪽 탭 2개
//   한국어 화면의 위쪽 메뉴 끝에는 '관리자' 칸을 더합니다(하단 탭 · 여행자 화면에는 없음).
// 언어별 여행자 화면(/foreigner/en · zh · zht · ja)에서는 서비스 이름과 메뉴를 그 언어로 바꿉니다.
//   메뉴: 그 언어 화면의 처음(홈) · 언어 고르기(/ 의 언어 카드). 한국어 전용인 '탐색'은 빼 둡니다.
//   색도 그 언어 화면과 같게(data-theme, globals.css) 맞춥니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Languages, Lock, type LucideIcon } from "lucide-react";
import { ADMIN_NAV_ITEM, BRAND, NAV_ITEMS } from "@/lib/brand";
import { LANG_META, langFromPath } from "@/lib/i18n/lang";
import { messagesFor } from "@/lib/i18n/messages";

type NavItem = { href: string; label: string; icon: "home" | "compass" | "languages" | "lock" };

const ICONS: Record<NavItem["icon"], LucideIcon> = {
  home: Home,
  compass: Compass,
  languages: Languages,
  lock: Lock,
};

// 지금 주소가 메뉴의 href 에 해당하는지("/" 는 정확히 같을 때만)
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  const lang = langFromPath(pathname);
  const t = lang ? messagesFor(lang).header : null;

  const brandHref = lang ? LANG_META[lang].path : "/";
  const brandName = t ? t.brand : BRAND.name;
  const items: readonly NavItem[] =
    lang && t
      ? [
          { href: LANG_META[lang].path, label: t.home, icon: "home" },
          { href: "/", label: t.languages, icon: "languages" },
        ]
      : NAV_ITEMS;
  // 관리 화면은 한국어 전용이라 여행자 화면의 메뉴에는 넣지 않습니다.
  const topItems: readonly NavItem[] = lang ? items : [...items, ADMIN_NAV_ITEM];
  const htmlLang = lang ? LANG_META[lang].htmlLang : undefined; // 한국어 화면은 <html lang="ko"> 그대로

  return (
    <>
      <header lang={htmlLang} data-theme={lang ?? undefined} className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href={brandHref} className="text-lg font-extrabold text-primary">
            {brandName}
          </Link>
          {/* 넓은 화면에서만 보이는 상단 메뉴 */}
          <nav aria-label={t ? t.mainMenu : "주요 메뉴"} className="hidden gap-1 md:flex">
            {topItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1 rounded-pill px-4 py-2 text-sm font-semibold transition-colors ${
                    active ? "bg-primary text-white" : "text-ink hover:bg-sand"
                  }`}
                >
                  {item.icon === "lock" && <Lock size={14} aria-hidden="true" />}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* 좁은 화면에서만 보이는 하단 탭 */}
      <nav
        lang={htmlLang}
        data-theme={lang ?? undefined}
        aria-label={t ? t.bottomMenu : "하단 메뉴"}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-line bg-surface md:hidden"
      >
        {items.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              <Icon size={22} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
