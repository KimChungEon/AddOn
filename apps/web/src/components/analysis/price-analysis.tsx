"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Store, TrendingUp, Users } from "lucide-react";
import { TARGET_COST_RATE, estimateMonthly, evaluatePrice, recommendPrice, type PriceRecommendation } from "@addon/domain";
import type { AnalysisContext, CompetitorPrice } from "@/lib/api";
import { formatPercent, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "@/components/builder/quantity-stepper";

const BUSINESS_DAYS = 26;

interface PriceAnalysisProps {
  context: AnalysisContext;
  initialMenuId: string;
}

export function PriceAnalysis({ context, initialMenuId }: PriceAnalysisProps) {
  const [menuId, setMenuId] = useState(initialMenuId);
  const [areaId, setAreaId] = useState(context.areas[0].id);
  const area = context.areas.find((a) => a.id === areaId)!;
  const [dailySales, setDailySales] = useState(area.defaultDailySales);
  /** null 이면 추천가 사용 */
  const [customPrice, setCustomPrice] = useState<number | null>(null);

  const menu = context.menus.find((m) => m.id === menuId)!;
  const competitors = useMemo(() => context.competitors[areaId]?.[menuId] ?? [], [context.competitors, areaId, menuId]);
  const rec = useMemo(() => recommendPrice(menu.cost, competitors.map((c) => c.price)), [menu.cost, competitors]);

  const price = customPrice ?? rec.recommendedPrice;
  const evaluation = evaluatePrice(menu.cost, price);
  const monthly = estimateMonthly(price, menu.cost, dailySales, BUSINESS_DAYS);

  const selectMenu = (id: string) => {
    setMenuId(id);
    setCustomPrice(null);
    const slug = context.menus.find((m) => m.id === id)?.slug;
    if (slug) window.history.replaceState(null, "", `?menu=${slug}`);
  };
  const selectArea = (id: string) => {
    setAreaId(id);
    setCustomPrice(null);
    setDailySales(context.areas.find((a) => a.id === id)!.defaultDailySales);
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-8">
      <div className="space-y-4">
        {/* 1. 분석 대상: 메뉴 · 매장 · 상권 */}
        <Card>
          <CardTitle step={1}>분석 조건</CardTitle>

          <label htmlFor="analysis-menu" className="block text-[13px] font-medium text-foreground">
            메뉴
          </label>
          <select
            id="analysis-menu"
            value={menuId}
            onChange={(e) => selectMenu(e.target.value)}
            className="mt-1.5 h-12 w-full appearance-none rounded-xl bg-card bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%237a6f60%22 stroke-width=%222%22><path d=%22M4 6l4 4 4-4%22/></svg>')] bg-[right_14px_center] bg-no-repeat px-4 pr-10 text-[15px] font-semibold text-foreground ring-1 ring-input focus:outline-none focus:ring-2 focus:ring-olive/60"
          >
            <optgroup label="ADDON PLUS">
              {context.menus
                .filter((m) => m.type === "ADDON_PLUS")
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="EASY PACK">
              {context.menus
                .filter((m) => m.type === "EASY_PACK")
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </optgroup>
          </select>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            {menu.basePackName} 기반 ·{" "}
            <Link href={`/menus/${menu.slug}`} className="font-medium text-foreground underline underline-offset-2">
              완성 가이드
            </Link>
          </p>

          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-muted/70 p-4">
            <Store className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <dl className="grid flex-1 grid-cols-[52px_1fr] gap-y-1 text-[13px]">
              <dt className="text-muted-foreground">매장</dt>
              <dd className="font-medium text-foreground">{context.store.name}</dd>
              <dt className="text-muted-foreground">업종</dt>
              <dd className="font-medium text-foreground">{context.store.category}</dd>
              <dt className="text-muted-foreground">위치</dt>
              <dd className="font-medium text-foreground">{context.store.address}</dd>
            </dl>
          </div>

          <p className="mb-2 mt-5 text-[13px] font-medium text-foreground">주변 상권 유형</p>
          <div role="radiogroup" aria-label="주변 상권 유형" className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1">
            {context.areas.map((a) => (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={a.id === areaId}
                onClick={() => selectArea(a.id)}
                className={cn(
                  "h-10 rounded-xl text-[13px] font-semibold transition-colors",
                  a.id === areaId ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {a.name.replace(" 상권", "")}
              </button>
            ))}
          </div>
        </Card>

        {/* 2. 주변 상권 */}
        <Card>
          <CardTitle step={2}>주변 상권</CardTitle>
          <dl className="grid grid-cols-2 gap-2.5 text-[13px]">
            <Fact icon={MapPin} label="상권 위치" value={area.locationHint} />
            <Fact icon={Users} label="주 고객층" value={area.customers} />
            <Fact icon={TrendingUp} label="유동인구" value={area.footTraffic} />
            <Fact icon={Store} label="경쟁 밀도" value={area.competition} />
          </dl>
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">피크 시간</span> {area.peak} · {area.note}
          </p>
        </Card>

        {/* 3. 경쟁 메뉴 가격 */}
        <Card>
          <CardTitle step={3}>경쟁 메뉴 가격</CardTitle>
          <PriceRange rec={rec} competitors={competitors} price={price} />
          <ul className="mt-4 divide-y divide-border/60 rounded-2xl ring-1 ring-border/60">
            {competitors.map((c) => (
              <li key={c.label} className="flex items-center justify-between px-4 py-2.5 text-[13px]">
                <span className="text-foreground">
                  {c.label} <span className="tabular text-muted-foreground">· {c.distanceM}m</span>
                </span>
                <span className="tabular font-semibold text-foreground">{formatWon(c.price)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12px] text-muted-foreground">
            유사 메뉴 기준 · 중앙값 {formatWon(rec.marketMedian)} · 경쟁 매장은 익명 샘플입니다.
          </p>
        </Card>
      </div>

      {/* 4. 추천 판매가 · 수익 */}
      <div className="mt-4 space-y-4 lg:sticky lg:top-24 lg:mt-0">
        <Card className="ring-forest/25">
          <CardTitle step={4}>추천 판매가</CardTitle>
          <p className="tabular text-[34px] font-bold leading-none tracking-tight text-forest" aria-live="polite">
            {formatWon(rec.recommendedPrice)}
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {rec.basis === "MARKET"
              ? `주변 시장가(중앙값 ${formatWon(rec.marketMedian)})로도 목표 원가율 35% 이내를 지킬 수 있어 시장가를 추천합니다.`
              : `시장가(${formatWon(rec.marketPrice)})로는 원가율이 ${formatPercent(menu.cost / rec.marketPrice)}로 목표를 넘습니다. 목표가 기준으로 추천하며, 시장보다 높을 수 있습니다.`}
          </p>

          <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
            <Metric label="예상 원가" value={formatWon(menu.cost)} />
            <Metric label="원가율" value={formatPercent(rec.costRate)} tone={rec.costRate <= TARGET_COST_RATE ? "good" : "warn"} />
            <Metric label="1인분 이익" value={formatWon(rec.profit)} />
          </dl>

          <details className="mt-4 rounded-xl bg-muted/70 p-3 text-[12px] leading-relaxed text-muted-foreground">
            <summary className="cursor-pointer font-medium text-foreground">추천 계산 방식</summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>목표가 = 원가 ÷ 0.35 (100원 올림) = {formatWon(rec.targetPrice)}</li>
              <li>시장가 = 경쟁 가격 중앙값 (500원 반올림) = {formatWon(rec.marketPrice)}</li>
              <li>추천가 = 시장가와 목표가(500원 올림) 중 큰 값</li>
            </ul>
          </details>
        </Card>

        <Card>
          <CardTitle step={5}>예상 수익</CardTitle>
          <label htmlFor="analysis-price" className="block text-[13px] font-medium text-foreground">
            판매가
          </label>
          <div className="mt-1.5 flex h-12 items-center rounded-xl bg-card px-4 ring-1 ring-input focus-within:ring-2 focus-within:ring-olive/60">
            <input
              id="analysis-price"
              inputMode="numeric"
              autoComplete="off"
              value={customPrice === 0 ? "" : price.toLocaleString("ko-KR")}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 7);
                setCustomPrice(digits ? Number(digits) : 0);
              }}
              className="tabular h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none"
            />
            <span className="text-[14px] text-muted-foreground">원</span>
          </div>
          {customPrice !== null && customPrice !== rec.recommendedPrice && (
            <button
              type="button"
              onClick={() => setCustomPrice(null)}
              className="mt-1.5 h-8 text-[12px] font-medium text-forest underline underline-offset-2"
            >
              추천가({formatWon(rec.recommendedPrice)})로 되돌리기
            </button>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <span>
              <span className="block text-[13px] font-medium text-foreground">일 판매량</span>
              <span className="block text-[12px] text-muted-foreground">상권 기본값 {area.defaultDailySales}그릇 (샘플 가정)</span>
            </span>
            <QuantityStepper
              value={dailySales}
              unit="그릇"
              min={5}
              max={300}
              label="일 판매량"
              onChange={(d) => setDailySales((v) => Math.min(300, Math.max(5, v + d * 5)))}
            />
          </div>

          <dl className="mt-4 space-y-2 rounded-2xl bg-muted/70 p-4 text-[13px]">
            <Row label="원가율" value={evaluation.costRate === null ? "-" : formatPercent(evaluation.costRate)} />
            <Row label={`월 매출 (${BUSINESS_DAYS}일)`} value={formatWon(monthly.revenue)} />
            <Row label="월 재료비" value={`− ${formatWon(monthly.ingredientCost)}`} />
            <div className="flex items-baseline justify-between border-t border-border/70 pt-2">
              <dt className="font-semibold text-foreground">월 예상 이익</dt>
              <dd className={cn("tabular text-[18px] font-bold", monthly.grossProfit < 0 ? "text-destructive" : "text-forest")}>
                {formatWon(monthly.grossProfit)}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
            재료비만 차감한 값입니다. 인건비·임대료·카드 수수료는 포함되지 않습니다.
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ── 보조 컴포넌트 ───────────────────────────── */

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60 md:p-6", className)}>{children}</section>;
}

function CardTitle({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 text-[17px] font-bold text-foreground">
      <span className="tabular flex size-6 items-center justify-center rounded-full bg-forest-soft text-[12px] font-bold text-forest">
        {step}
      </span>
      {children}
    </h2>
  );
}

function Fact({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted/70 p-3">
      <dt className="flex items-center gap-1 text-[12px] text-muted-foreground">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-foreground">{value}</dd>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" }) {
  return (
    <div className="rounded-xl bg-muted/70 px-2 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "tabular mt-0.5 text-[15px] font-bold",
          tone === "good" ? "text-forest" : tone === "warn" ? "text-brown" : "text-foreground",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular font-medium text-foreground">{value}</dd>
    </div>
  );
}

/** 가격 분포: 경쟁 가격(점) · 중앙값 · 목표가 · 현재 판매가 */
function PriceRange({ rec, competitors, price }: { rec: PriceRecommendation; competitors: CompetitorPrice[]; price: number }) {
  const lo = Math.min(rec.marketMin, rec.targetPrice, price);
  const hi = Math.max(rec.marketMax, rec.targetPrice, price);
  const pad = Math.max(500, (hi - lo) * 0.1);
  const min = lo - pad;
  const max = hi + pad;
  const pos = (v: number) => `${((v - min) / (max - min)) * 100}%`;

  return (
    <figure aria-label="경쟁 메뉴 가격 분포">
      <div className="relative mx-2 h-16">
        {/* 축 */}
        <div className="absolute inset-x-0 top-8 h-1.5 rounded-full bg-beige" />
        <div
          className="absolute top-8 h-1.5 rounded-full bg-brown/30"
          style={{ left: pos(rec.marketMin), width: `calc(${pos(rec.marketMax)} - ${pos(rec.marketMin)})` }}
        />
        {competitors.map((c) => (
          <span
            key={c.label}
            className="absolute top-[30px] size-2.5 -translate-x-1/2 rounded-full bg-brown/60 ring-2 ring-card"
            style={{ left: pos(c.price) }}
          />
        ))}
        {/* 목표가 */}
        <span className="absolute top-5 h-7 w-px -translate-x-1/2 border-l border-dashed border-olive" style={{ left: pos(rec.targetPrice) }} />
        {/* 현재 판매가 */}
        <span className="absolute top-0 -translate-x-1/2 text-center" style={{ left: pos(price) }}>
          <span className="tabular block whitespace-nowrap rounded-full bg-forest px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
            {formatWon(price)}
          </span>
          <span className="mx-auto mt-0.5 block h-4 w-0.5 bg-forest" />
        </span>
      </div>
      <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-brown/60" /> 경쟁 가격 {formatWon(rec.marketMin)}~{formatWon(rec.marketMax)}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-3 border-l border-dashed border-olive" /> 목표가 {formatWon(rec.targetPrice)}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-full bg-forest" /> 판매가
        </span>
      </figcaption>
    </figure>
  );
}

