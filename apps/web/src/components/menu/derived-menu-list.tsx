import Link from "next/link";
import { ChevronRight, Clock } from "lucide-react";
import type { MenuSummary } from "@/lib/api";
import { formatMinutes, formatWon } from "@/lib/format";
import { VerificationBadge } from "./verification-badge";

/** 기본 팩에서 파생된 완성 메뉴 목록 ("+ 삼겹살 → 삼겹살 김치찌개") */
export function DerivedMenuList({ menus }: { menus: MenuSummary[] }) {
  return (
    <ol className="space-y-2.5">
      {menus.map((m) => (
        <li key={m.id}>
          <Link
            href={`/menus/${m.slug}`}
            className="flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border/60 transition-shadow hover:shadow-soft"
          >
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-olive-soft text-[16px] font-semibold text-olive"
            >
              +
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-medium text-olive">{m.mainAddons.join(", ")} 추가</span>
              <span className="block truncate text-[15px] font-bold text-foreground">{m.name}</span>
              <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                <span className="tabular">
                  원가 <strong className="font-semibold text-foreground">{formatWon(m.estimatedCost)}</strong>
                </span>
                <span className="tabular inline-flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden />
                  {formatMinutes(m.cookMinutes)}
                </span>
                <VerificationBadge state={m.verification} />
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ol>
  );
}
