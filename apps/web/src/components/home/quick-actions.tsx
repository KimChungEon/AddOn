import Link from "next/link";
import { Carrot, CirclePlus, LayoutGrid, Package } from "lucide-react";

const ACTIONS = [
  { href: "/menus", label: "메뉴 탐색", desc: "완성 메뉴 둘러보기", icon: LayoutGrid, tone: "bg-forest-soft text-forest" },
  { href: "/addon-plus", label: "ADDON PLUS", desc: "팩 + 재료로 구성", icon: CirclePlus, tone: "bg-olive-soft text-olive" },
  { href: "/easy-pack", label: "EASY PACK", desc: "원팩 간편 조리", icon: Package, tone: "bg-brown-soft text-brown" },
  { href: "/ingredients", label: "식자재 구매", desc: "채소 · 양념 등", icon: Carrot, tone: "bg-muted text-foreground/80" },
];

export function QuickActions() {
  return (
    <nav aria-label="바로가기" className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
      {ACTIONS.map(({ href, label, desc, icon: Icon, tone }) => (
        <Link
          key={href}
          href={href}
          className="flex min-h-[68px] items-center gap-3 rounded-2xl bg-card px-3.5 py-3 shadow-soft ring-1 ring-border/60 transition-shadow hover:shadow-lift"
        >
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon className="size-5" strokeWidth={1.8} aria-hidden />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-semibold text-foreground">{label}</span>
            <span className="block truncate text-[12px] text-muted-foreground">{desc}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
