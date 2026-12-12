import { Package, PackagePlus } from "lucide-react";
import type { MenuType } from "@addon/domain";
import { cn } from "@/lib/utils";

/**
 * 구성 방식 공식
 *   EASY PACK  : [원팩] = 완성 메뉴
 *   ADDON PLUS : [기본 팩] + [추가 재료] = 완성 메뉴
 */
export function CompositionFormula({ type, className }: { type: MenuType; className?: string }) {
  const chip = "inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium";
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground", className)}>
      {type === "EASY_PACK" ? (
        <>
          <span className={cn(chip, "bg-brown-soft text-brown")}>
            <Package className="size-3.5" aria-hidden />
            원팩
          </span>
          <span aria-hidden>=</span>
          <span className={cn(chip, "bg-card text-foreground ring-1 ring-border")}>완성 메뉴</span>
        </>
      ) : (
        <>
          <span className={cn(chip, "bg-olive-soft text-olive")}>
            <Package className="size-3.5" aria-hidden />
            기본 팩
          </span>
          <span aria-hidden>+</span>
          <span className={cn(chip, "bg-olive-soft text-olive")}>
            <PackagePlus className="size-3.5" aria-hidden />
            추가 재료
          </span>
          <span aria-hidden>=</span>
          <span className={cn(chip, "bg-card text-foreground ring-1 ring-border")}>완성 메뉴</span>
        </>
      )}
    </div>
  );
}
