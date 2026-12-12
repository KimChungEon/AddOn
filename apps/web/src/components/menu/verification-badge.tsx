import { BadgeCheck, CircleDashed, Hourglass } from "lucide-react";
import { VERIFICATION_LABEL } from "@addon/domain";
import type { VerificationState } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * 검증 상태. 검증 기록이 없는 메뉴는 "검증 전"으로만 표시하고 인증 표시를 하지 않는다.
 */
export function VerificationBadge({ state, className }: { state: VerificationState; className?: string }) {
  const Icon = state === "VERIFIED" ? BadgeCheck : state === "IN_REVIEW" ? Hourglass : CircleDashed;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[12px] font-medium",
        state === "VERIFIED" ? "text-forest" : "text-muted-foreground",
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={state === "VERIFIED" ? 2.2 : 1.8} aria-hidden />
      {VERIFICATION_LABEL[state]}
    </span>
  );
}
