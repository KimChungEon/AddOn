"use client";

import Link from "next/link";
import { ArrowRight, Calculator } from "lucide-react";
import { INGREDIENT_CATEGORY_LABEL, TARGET_COST_RATE } from "@addon/domain";
import { formatPackFraction, formatPercent, formatQuantity, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { MenuBuilderModel } from "./use-menu-builder";

/** 6단계: 예상 원가 확인 — 1인분 원가 내역, 조리 인분 수 기준 합계, 판매가 시뮬레이션 */
export function CostSummary({ model, className }: { model: MenuBuilderModel; className?: string }) {
  const { pack, cost, state, targetPrice, evaluation, packsNeeded, ingredientById, actions, match } = model;
  // 상권 분석은 등록 메뉴 기준 — 같은/비슷한 등록 메뉴가 있으면 그 메뉴로 연결
  const analysisMenu = match.kind === "none" ? null : match.variant;

  return (
    <section
      id="cost-summary"
      aria-labelledby="cost-title"
      className={cn("scroll-mt-20 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60 md:p-6", className)}
    >
      <header className="flex items-center gap-2">
        <Calculator className="size-5 text-forest" strokeWidth={1.8} aria-hidden />
        <h2 id="cost-title" className="text-[17px] font-bold text-foreground">
          예상 원가
        </h2>
        <span className="ml-auto text-[12px] text-muted-foreground">1인분 기준</span>
      </header>

      <p className="tabular mt-3 text-[32px] font-bold leading-none tracking-tight text-foreground" aria-live="polite">
        {formatWon(cost.total)}
      </p>
      <p className="mt-1.5 text-[12px] text-muted-foreground">
        기본 팩 {formatWon(cost.baseCost)} + 추가 재료 {formatWon(cost.addonCost)}
      </p>

      {/* 원가 내역 */}
      <table className="mt-5 w-full text-[13px]">
        <caption className="sr-only">1인분 원가 내역</caption>
        <tbody className="divide-y divide-border/60">
          <tr>
            <th scope="row" className="py-2.5 text-left font-medium text-foreground">
              {pack.name}
              <span className="block text-[12px] font-normal text-muted-foreground">{formatPackFraction(cost.basePackQuantity)}</span>
            </th>
            <td className="tabular py-2.5 text-right font-semibold text-foreground">{formatWon(cost.baseCost)}</td>
          </tr>
          {cost.lines.map((l) => {
            const ing = ingredientById.get(l.ingredientId);
            return (
              <tr key={l.ingredientId}>
                <th scope="row" className="py-2.5 text-left font-medium text-foreground">
                  {l.name}
                  <span className="block text-[12px] font-normal text-muted-foreground">
                    {formatQuantity(l.quantity, l.unit)}
                    {ing && ` · ${INGREDIENT_CATEGORY_LABEL[ing.category]}`}
                  </span>
                </th>
                <td className="tabular py-2.5 text-right text-foreground">{formatWon(l.cost)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* 조리 인분 수 기준 */}
      <div className="mt-4 rounded-2xl bg-muted/70 p-4 text-[13px]">
        <div className="flex justify-between">
          <span className="text-muted-foreground">{state.servings}인분 조리 시 원가</span>
          <span className="tabular font-semibold text-foreground">{formatWon(cost.total * state.servings)}</span>
        </div>
        <div className="mt-1.5 flex justify-between">
          <span className="text-muted-foreground">필요한 기본 팩</span>
          <span className="tabular font-semibold text-foreground">{packsNeeded}팩</span>
        </div>
      </div>

      {/* 판매가 시뮬레이션 — 명확한 수식으로 계산 */}
      <div className="mt-6 border-t border-border/70 pt-5">
        <h3 className="text-[15px] font-bold text-foreground">판매가 시뮬레이션</h3>
        <div className="mt-3 flex items-baseline justify-between rounded-2xl bg-forest-soft/70 p-4">
          <span className="text-[13px] text-forest">
            목표 원가율 {Math.round(TARGET_COST_RATE * 100)}% 기준 판매가
            <span className="block text-[11px] text-forest/70">원가 ÷ 0.35, 100원 단위 올림</span>
          </span>
          <span className="tabular text-[18px] font-bold text-forest">{formatWon(targetPrice)}</span>
        </div>

        <label htmlFor="selling-price" className="mt-4 block text-[13px] font-medium text-foreground">
          예상 판매가 입력
        </label>
        <div className="mt-1.5 flex h-12 items-center rounded-xl bg-card px-4 ring-1 ring-input focus-within:ring-2 focus-within:ring-olive/60">
          <input
            id="selling-price"
            inputMode="numeric"
            autoComplete="off"
            placeholder={targetPrice.toLocaleString("ko-KR")}
            value={state.sellingPrice ? state.sellingPrice.toLocaleString("ko-KR") : ""}
            onChange={(e) => {
              const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 7);
              actions.setSellingPrice(digits ? Number(digits) : null);
            }}
            className="tabular h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground/60"
          />
          <span className="text-[14px] text-muted-foreground">원</span>
        </div>

        {evaluation && evaluation.costRate !== null && (
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]">
            <div className="rounded-xl bg-muted/70 p-3">
              <dt className="text-muted-foreground">원가율</dt>
              <dd className={cn("tabular mt-0.5 text-[17px] font-bold", evaluation.meetsTarget ? "text-forest" : "text-brown")}>
                {formatPercent(evaluation.costRate)}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/70 p-3">
              <dt className="text-muted-foreground">1인분 예상 이익</dt>
              <dd className={cn("tabular mt-0.5 text-[17px] font-bold", evaluation.profit < 0 ? "text-destructive" : "text-foreground")}>
                {formatWon(evaluation.profit)}
              </dd>
            </div>
            <p
              className={cn(
                "col-span-2 rounded-xl px-3 py-2 text-[12px] font-medium",
                evaluation.meetsTarget ? "bg-forest-soft text-forest" : "bg-brown-soft text-brown",
              )}
            >
              {evaluation.meetsTarget
                ? "목표 원가율 35% 이내입니다."
                : `목표 원가율 35%를 넘습니다. ${formatWon(targetPrice)} 이상이면 목표에 맞습니다.`}
            </p>
          </dl>
        )}

        <Link
          href={analysisMenu ? `/analysis?menu=${analysisMenu.slug}` : "/analysis"}
          className="mt-4 flex min-h-12 items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium text-foreground ring-1 ring-border hover:bg-muted"
        >
          <span>
            상권 분석으로 판매가 추천 받기
            <span className="block text-[11px] font-normal text-muted-foreground">
              {analysisMenu
                ? match.kind === "exact"
                  ? "샘플 상권 데이터 기준"
                  : `등록 메뉴 ‘${analysisMenu.name}’ 기준 · 샘플`
                : "등록 메뉴 기준으로 제공 · 샘플"}
            </span>
          </span>
          <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
        </Link>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">
        샘플 공급가 기준 계산값이며 원 단위로 반올림해 표시합니다. 35%는 사업 목표치로, 모든 메뉴에서 보장되지 않습니다.
      </p>
    </section>
  );
}
