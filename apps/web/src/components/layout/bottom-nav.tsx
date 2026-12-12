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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-card/95 backdrop-blur-md pb-safe md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = pathname ? isActive(pathname, item) : false;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-forest" : "text-muted-foreground",
                )}
              >
                {item.emphasis ? (
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-full transition-colors",
                      active ? "bg-forest text-primary-foreground" : "bg-forest-soft text-forest",
                    )}
                  >
                    <Icon className="size-[18px]" strokeWidth={2} />
                  </span>
                ) : (
                  <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.7} />
                )}
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
