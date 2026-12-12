import Link from "next/link";
import { BadgeCheck, ChevronRight, CircleDashed, Hourglass, Lightbulb, UtensilsCrossed } from "lucide-react";
import {
  INGREDIENT_CATEGORY_LABEL,
  TARGET_COST_RATE,
  VERIFICATION_LABEL,
  priceForTargetRate,
  type MenuStep,
  type MenuVerification,
  type Plating,
} from "@addon/domain";
import type { MenuDetail, MenuDetailLine } from "@/lib/api";
import { formatMinutes, formatPackFraction, formatQuantity, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ── 공통 ───────────────────────────── */

export function GuideSection({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-32">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id={`${id}-title`} className="text-[18px] font-bold text-foreground">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** 섹션 바로가기 (상단 고정) */
export function GuideSectionNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav
      aria-label="가이드 목차"
      className="sticky top-14 z-30 -mx-5 border-b border-border/70 bg-background/95 px-5 backdrop-blur-md md:top-16 md:mx-0 md:rounded-2xl md:border md:px-2"
    >
      <ul className="scrollbar-none flex gap-1 overflow-x-auto py-2">
        {items.map((it) => (
          <li key={it.id} className="shrink-0">
            <a
              href={`#${it.id}`}
              className="flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ── 구성: 기본 상품 + 추가 재료 + 추가 조미료 ───────────────────────────── */

function LineRow({ line }: { line: MenuDetailLine }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-foreground">
          {line.name}
          {line.role === "MAIN_ADDON" && (
            <span className="ml-1.5 rounded-full bg-olive-soft px-1.5 py-0.5 align-middle text-[10px] font-semibold text-olive">
              주재료
            </span>
          )}
        </p>
        <p className="truncate text-[12px] text-muted-foreground">
          {[INGREDIENT_CATEGORY_LABEL[line.ingredient.category], line.ingredient.origin, line.ingredient.spec]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="tabular text-[14px] font-semibold text-foreground">{formatQuantity(line.quantity, line.unit)}</p>
        <p className="tabular text-[12px] text-muted-foreground">{formatWon(line.cost)}</p>
      </div>
    </li>
  );
}

export function CompositionSection({ detail }: { detail: MenuDetail }) {
  const { menu, pack, manufacturer, cost, lines } = detail;
  const addons = lines.filter((l) => l.role === "MAIN_ADDON" || l.role === "SUB_ADDON");
  const seasonings = lines.filter((l) => l.role === "SEASONING" || l.role === "GARNISH");
  const isEasy = menu.type === "EASY_PACK";

  return (
    <GuideSection id="composition" title="메뉴 구성" aside={<span className="text-[12px] text-muted-foreground">1인분 기준</span>}>
      {/* 기본 상품 */}
      <Link
        href={`/packs/${pack.slug}`}
        className="flex items-center gap-3 rounded-2xl bg-card p-4 ring-1 ring-border/60 transition-shadow hover:shadow-soft"
      >
        <div className="min-w-0 flex-1">
          <p className={cn("text-[11px] font-semibold tracking-[0.1em]", isEasy ? "text-brown" : "text-olive")}>
            {isEasy ? "EASY PACK · 원팩" : "기본 팩"}
          </p>
          <p className="mt-0.5 text-[15px] font-bold text-foreground">{pack.name}</p>
          <p className="truncate text-[12px] text-muted-foreground">
            {manufacturer?.name ?? "-"} · {pack.netWeightG}g · {pack.servingsPerPack}인분 팩
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="tabular text-[14px] font-semibold text-foreground">{formatPackFraction(cost.basePackQuantity)}</p>
          <p className="tabular text-[12px] text-muted-foreground">{formatWon(cost.baseCost)}</p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>

      {isEasy ? (
        <p className="mt-3 rounded-2xl bg-brown-soft/60 p-4 text-[13px] leading-relaxed text-brown">
          추가 재료 없이 원팩 하나로 완성되는 메뉴입니다.
        </p>
      ) : (
        <>
          <h3 className="mb-1 mt-5 text-[14px] font-semibold text-foreground">추가 재료</h3>
          <ul className="divide-y divide-border/60 rounded-2xl bg-card px-4 ring-1 ring-border/60">
            {addons.map((l) => (
              <LineRow key={l.ingredientId} line={l} />
            ))}
          </ul>
          {seasonings.length > 0 && (
            <>
              <h3 className="mb-1 mt-5 text-[14px] font-semibold text-foreground">추가 조미료 · 고명</h3>
              <ul className="divide-y divide-border/60 rounded-2xl bg-card px-4 ring-1 ring-border/60">
                {seasonings.map((l) => (
                  <LineRow key={l.ingredientId} line={l} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </GuideSection>
  );
}

/* ── 조리 순서 ───────────────────────────── */

export function CookStepsSection({ steps }: { steps: MenuStep[] }) {
  const total = steps.reduce((s, x) => s + x.minutes, 0);
  // 단계별 누적 시간
  const cumulative = steps.map((_, i) => steps.slice(0, i + 1).reduce((s, x) => s + x.minutes, 0));
  return (
    <GuideSection
      id="steps"
      title="조리 순서"
      aside={<span className="tabular text-[13px] font-semibold text-forest">총 {formatMinutes(total)}</span>}
    >
      <ol className="relative space-y-3 before:absolute before:bottom-5 before:left-[15px] before:top-5 before:w-px before:bg-border">
        {steps.map((step, i) => {
          const elapsed = cumulative[i];
          return (
            <li key={step.order} className="relative flex gap-3.5">
              <span className="tabular relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-forest text-[13px] font-bold text-primary-foreground ring-4 ring-background">
                {step.order}
              </span>
              <div className="min-w-0 flex-1 rounded-2xl bg-card p-4 ring-1 ring-border/60">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[15px] font-bold text-foreground">{step.title}</p>
                  <p className="tabular shrink-0 text-[12px] text-muted-foreground">
                    {formatMinutes(step.minutes)} · 누적 {formatMinutes(elapsed)}
                  </p>
                </div>
                <p className="mt-1 text-[14px] leading-relaxed text-foreground/85">{step.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </GuideSection>
  );
}

/* ── 플레이팅 · 추천 식기 ───────────────────────────── */

export function PlatingSection({ plating }: { plating: Plating }) {
  return (
    <GuideSection id="plating" title="플레이팅 · 추천 식기">
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border/60">
        <p className="text-[14px] leading-relaxed text-foreground/90">{plating.summary}</p>
        {plating.tips.length > 0 && (
          <ul className="mt-3 space-y-2 border-t border-border/60 pt-3">
            {plating.tips.map((tip) => (
              <li key={tip} className="flex gap-2 text-[13px] leading-relaxed text-muted-foreground">
                <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-olive" aria-hidden />
                {tip}
              </li>
            ))}
          </ul>
        )}
      </div>

      <h3 className="mb-2 mt-5 text-[14px] font-semibold text-foreground">추천 접시 · 그릇</h3>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {plating.tableware.map((t) => (
          <li key={t.name} className="flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-border/60">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-beige text-brown">
              <UtensilsCrossed className="size-5" strokeWidth={1.6} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold text-foreground">{t.name}</span>
              <span className="block text-[12px] text-muted-foreground">{t.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <Link
        href="/ingredients?cat=supply"
        className="mt-2 inline-flex h-10 items-center gap-0.5 text-[13px] font-medium text-forest underline-offset-2 hover:underline"
      >
        부자재에서 식기 구매하기 <ChevronRight className="size-4" aria-hidden />
      </Link>
    </GuideSection>
  );
}

/* ── 예상 원가 ───────────────────────────── */

export function GuideCostSection({ detail }: { detail: MenuDetail }) {
  const { cost, menu, pack } = detail;
  const target = priceForTargetRate(cost.total);
  return (
    <GuideSection id="cost" title="예상 원가">
      <div className="rounded-2xl bg-card p-5 ring-1 ring-border/60">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] text-muted-foreground">1인분 예상 원가</span>
          <span className="tabular text-[26px] font-bold text-foreground">{formatWon(cost.total)}</span>
        </div>
        <dl className="mt-3 space-y-1.5 border-t border-border/60 pt-3 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">기본 팩 ({formatPackFraction(cost.basePackQuantity)})</dt>
            <dd className="tabular text-foreground">{formatWon(cost.baseCost)}</dd>
          </div>
          {cost.lines.length > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">추가 재료·조미료 {cost.lines.length}종</dt>
              <dd className="tabular text-foreground">{formatWon(cost.addonCost)}</dd>
            </div>
          )}
        </dl>
        <div className="mt-4 flex items-baseline justify-between rounded-xl bg-forest-soft/70 p-3.5">
          <span className="text-[13px] text-forest">
            목표 원가율 {Math.round(TARGET_COST_RATE * 100)}% 기준 판매가
            <span className="block text-[11px] text-forest/70">원가 ÷ 0.35, 100원 단위 올림</span>
          </span>
          <span className="tabular text-[17px] font-bold text-forest">{formatWon(target)}</span>
        </div>

        <div className="mt-4 grid gap-2">
          {menu.type === "ADDON_PLUS" && (
            <Link
              href={`/addon-plus?menu=${menu.slug}`}
              className="flex h-12 items-center justify-center rounded-xl bg-forest text-[14px] font-medium text-primary-foreground hover:bg-forest/90"
            >
              재료·사용량 바꿔서 원가 조정하기
            </Link>
          )}
          <Link
            href={`/analysis?menu=${menu.slug}`}
            className="flex h-12 items-center justify-center gap-1.5 rounded-xl text-[14px] font-medium text-foreground ring-1 ring-border hover:bg-muted"
          >
            상권 분석으로 판매가 추천 받기
            <span className="text-[11px] text-muted-foreground">샘플</span>
          </Link>
        </div>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
        {pack.name} 공급가와 재료 사용량으로 계산한 값이며, 공급가는 샘플입니다.
      </p>
    </GuideSection>
  );
}

/* ── 검증 정보 ───────────────────────────── */

export function VerificationSection({ verification }: { verification: MenuVerification | null }) {
  if (!verification) {
    return (
      <GuideSection id="verification" title="검증 정보">
        <div className="flex gap-3 rounded-2xl bg-muted/70 p-4">
          <CircleDashed className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
          <div>
            <p className="text-[14px] font-semibold text-foreground">{VERIFICATION_LABEL.NONE}</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
              아직 ADDON 테스트 키친 검증을 거치지 않은 메뉴입니다. 조리 시간과 완성도는 매장에서 확인해 주세요.
            </p>
          </div>
        </div>
      </GuideSection>
    );
  }
  const verified = verification.status === "VERIFIED";
  const Icon = verified ? BadgeCheck : Hourglass;
  return (
    <GuideSection id="verification" title="검증 정보">
      <div className={cn("rounded-2xl p-4", verified ? "bg-forest-soft/70" : "bg-muted/70")}>
        <p className={cn("flex items-center gap-1.5 text-[15px] font-bold", verified ? "text-forest" : "text-foreground")}>
          <Icon className="size-5" aria-hidden />
          {VERIFICATION_LABEL[verification.status]}
        </p>
        <dl className="mt-3 grid grid-cols-[72px_1fr] gap-y-1.5 text-[13px]">
          <dt className="text-muted-foreground">확인일</dt>
          <dd className="tabular text-foreground">{verification.checkedAt.replaceAll("-", ".")}</dd>
          <dt className="text-muted-foreground">방법</dt>
          <dd className="text-foreground">{verification.method}</dd>
          <dt className="text-muted-foreground">결과</dt>
          <dd className="text-foreground">{verification.note}</dd>
        </dl>
      </div>
    </GuideSection>
  );
}
