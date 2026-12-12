import { Clock } from "lucide-react";
import type { MenuSummary } from "@/lib/api";
import { formatMinutes, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { VerificationBadge } from "./verification-badge";

/** 메뉴 카드 우선 정보: 예상 원가 · 조리시간 · 검증 여부 */
export function MenuMetrics({ menu, className }: { menu: MenuSummary; className?: string }) {
  return (
    <dl className={cn("grid grid-cols-[1.25fr_1fr] gap-x-3 gap-y-1.5", className)}>
      <div className="col-span-2 flex items-baseline justify-between gap-2">
        <dt className="text-[12px] text-muted-foreground">예상 원가 (1인분)</dt>
        <dd className="tabular text-[16px] font-bold text-foreground">{formatWon(menu.estimatedCost)}</dd>
      </div>
      <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
        <dt className="sr-only">조리시간</dt>
        <Clock className="size-3.5" aria-hidden />
        <dd className="tabular">조리 {formatMinutes(menu.cookMinutes)}</dd>
      </div>
      <div className="flex justify-end">
        <dt className="sr-only">검증 여부</dt>
        <dd>
          <VerificationBadge state={menu.verification} />
        </dd>
      </div>
    </dl>
  );
}
