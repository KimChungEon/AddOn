import Link from "next/link";
import { Carrot, CirclePlus, Package, Search, type LucideIcon } from "lucide-react";

const ACTIONS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/menus", label: "메뉴 탐색", icon: Search },
  { href: "/addon-plus", label: "메뉴 만들기", icon: CirclePlus },
  { href: "/easy-pack", label: "EASY PACK", icon: Package },
  { href: "/ingredients", label: "식자재 구매", icon: Carrot },
];

/** 빠른 실행 — 연회색 둥근 사각형 안의 선 아이콘 + 라벨 */
export function QuickActions() {
  return (
    <section aria-labelledby="quick">
      <h2 id="quick" className="mb-3 text-[17px] font-bold tracking-[-0.01em] text-app-ink">
        빠른 실행
      </h2>
      <ul className="grid grid-cols-4 gap-2.5">
        {ACTIONS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex flex-col items-center gap-2.5 rounded-app-tile border border-app-line bg-app-card px-1 pb-3.5 pt-3.5 transition-colors hover:border-app-sub/40"
            >
              <span className="flex size-11 items-center justify-center rounded-app-inner bg-app-tile">
                <Icon aria-hidden className="size-[22px] text-app-ink" strokeWidth={1.7} />
              </span>
              <span className="whitespace-nowrap text-[13px] font-semibold text-app-ink">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
