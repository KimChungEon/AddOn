import { MENU_TYPE_LABEL, type MenuType } from "@addon/domain";
import { cn } from "@/lib/utils";

/**
 * EASY PACK / ADDON PLUS 구분 배지.
 * 우열이 아닌 구성 방식의 차이: EASY PACK = 웜 브라운, ADDON PLUS = 올리브.
 */
export function MenuTypeBadge({ type, className }: { type: MenuType; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-[11px] font-semibold tracking-[0.06em]",
        type === "EASY_PACK" ? "bg-brown-soft text-brown" : "bg-olive-soft text-olive",
        className,
      )}
    >
      {MENU_TYPE_LABEL[type]}
    </span>
  );
}

/** 구성 표기: "1 PACK" 또는 "PACK + 재료 3" */
export function CompositionLabel({ type, addonCount }: { type: MenuType; addonCount: number }) {
  return (
    <span className="text-[12px] text-muted-foreground">
      {type === "EASY_PACK" ? "원팩 · 추가 재료 없음" : `기본 팩 + 재료 ${addonCount}`}
    </span>
  );
}
