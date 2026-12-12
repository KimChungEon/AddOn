import { Info } from "lucide-react";
import type { DataSource } from "@addon/domain";
import { cn } from "@/lib/utils";

/** Mock 데이터 사용 중임을 알리는 안내. source 가 api 이면 렌더하지 않는다. */
export function SampleNotice({ source, className }: { source: DataSource; className?: string }) {
  if (source !== "mock") return null;
  return (
    <p className={cn("flex items-start gap-1.5 text-[12px] leading-relaxed text-muted-foreground", className)}>
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>
        현재 화면의 공급가·원가·검증 정보는 <strong className="font-semibold text-foreground/70">샘플 데이터</strong>
        입니다. 실제 공급가나 시장조사 결과가 아닙니다.
      </span>
    </p>
  );
}
