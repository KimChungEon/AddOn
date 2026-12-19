"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS, isActive } from "./nav-items";

/** 모바일 하단 네비게이션 (md 이상에서는 숨김) */
export function BottomNav() {
  const pathname = usePathname();
  return <BottomNavView pathname={pathname} />;
}

/** Suspense fallback 및 실제 렌더 공용 — pathname 이 없으면 활성 표시 없이 렌더 */
export function BottomNavView({ pathname }: { pathname?: string }) {
  return (
    <nav
      aria-label="주요 메뉴"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-app-line bg-app-card pb-safe md:hidden"
    >
      <ul className="mx-auto grid h-[68px] max-w-md grid-cols-5 gap-1 px-2 py-1.5">
        {NAV_ITEMS.map((item) => {
          const active = pathname ? isActive(pathname, item) : false;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 rounded-app-tile text-[11px] transition-colors",
                  active ? "bg-app-tile font-bold text-app-deep" : "font-medium text-app-sub hover:text-app-ink",
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.1 : 1.7} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
