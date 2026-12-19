"use client";

import Link from "next/link";
import { Bookmark, PackageCheck, ShoppingBag, type LucideIcon } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

/**
 * 숫자 타일 3개 — 이 브라우저에 저장된 실제 값.
 * 도입한 메뉴 = 주문 완료된 메뉴 수. 주문 기능 연결 전이라 항상 0.
 */
export function StatTiles() {
  const hydrated = useStoresHydrated();
  const saved = useSavedStore((s) => s.savedMenus.length);
  const cart = useCartStore((s) => s.lines.length);
  const items: { href: string; icon: LucideIcon; label: string; value: number }[] = [
    { href: "/my-menus", icon: Bookmark, label: "저장한 메뉴", value: saved },
    { href: "/my-menus?tab=ordered", icon: PackageCheck, label: "도입한 메뉴", value: 0 },
    { href: "/cart", icon: ShoppingBag, label: "장바구니", value: cart },
  ];
  return (
    <ul className="grid grid-cols-3 gap-2.5">
      {items.map(({ href, icon: Icon, label, value }) => (
        <li key={href}>
          <Link href={href} className="block rounded-app-tile border border-app-line bg-app-card px-3 pb-3.5 pt-3 transition-colors hover:border-app-sub/40">
            <span className="flex items-center gap-1 whitespace-nowrap text-[13px] font-semibold text-app-ink">
              <Icon aria-hidden className="size-[15px] shrink-0 text-app-sub" strokeWidth={1.8} />
              {label}
            </span>
            <span className="mt-2.5 flex items-baseline gap-1">
              <span className="tabular text-[30px] font-extrabold leading-none tracking-[-0.02em] text-app-ink">
                {hydrated ? value : "–"}
              </span>
              <span className="text-[13px] font-medium text-app-unit">개</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
