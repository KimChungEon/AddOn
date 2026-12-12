import Link from "next/link";
import type { MenuSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { FoodImage } from "@/components/common/food-image";
import { MenuMetrics } from "./menu-metrics";
import { MenuTypeBadge } from "./menu-type-badge";

/** "김치찌개 기본 팩 + 삼겹살" 처럼 구성을 한 줄로 */
export function compositionText(menu: MenuSummary): string {
  if (menu.type === "EASY_PACK") return "원팩 · 추가 재료 없음";
  const addons = menu.mainAddons.length ? menu.mainAddons.join(", ") : `재료 ${menu.addonCount}`;
  return `${menu.basePack.name} + ${addons}`;
}

/** 세로형 메뉴 카드 — 가로 스크롤 / 그리드용 */
export function MenuCard({ menu, className }: { menu: MenuSummary; className?: string }) {
  return (
    <Link
      href={`/menus/${menu.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl bg-card shadow-soft ring-1 ring-border/60 transition-shadow hover:shadow-lift",
        className,
      )}
    >
      <div className="relative">
        <FoodImage
          name={menu.name}
          cookMethod={menu.cookMethod}
          src={menu.imageUrl}
          showLabel={false}
          className="aspect-[4/3] w-full"
          sizes="(min-width: 768px) 300px, 70vw"
        />
        <MenuTypeBadge type={menu.type} className="absolute left-3 top-3 shadow-sm" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[16px] font-bold leading-snug text-foreground">{menu.name}</h3>
        <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">{compositionText(menu)}</p>
        <div className="mt-auto pt-4">
          <MenuMetrics menu={menu} className="border-t border-border/70 pt-3" />
        </div>
      </div>
    </Link>
  );
}

/** 가로형 메뉴 행 — 리스트용 */
export function MenuRow({ menu, note, className }: { menu: MenuSummary; note?: string; className?: string }) {
  return (
    <Link
      href={`/menus/${menu.slug}`}
      className={cn(
        "flex gap-4 rounded-2xl bg-card p-3 shadow-soft ring-1 ring-border/60 transition-shadow hover:shadow-lift",
        className,
      )}
    >
      <FoodImage
        name={menu.name}
        cookMethod={menu.cookMethod}
        src={menu.imageUrl}
        showLabel={false}
        className="size-[92px] shrink-0 rounded-xl"
        sizes="92px"
      />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-center gap-2">
          <MenuTypeBadge type={menu.type} className="h-5 px-2 text-[10px]" />
          {note && <span className="truncate text-[12px] text-olive">{note}</span>}
        </div>
        <h3 className="mt-1.5 truncate text-[15px] font-bold text-foreground">{menu.name}</h3>
        <p className="truncate text-[12px] text-muted-foreground">{compositionText(menu)}</p>
        <MenuMetrics menu={menu} className="mt-auto pt-2" />
      </div>
    </Link>
  );
}
