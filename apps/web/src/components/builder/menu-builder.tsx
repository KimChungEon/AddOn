"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Bookmark, BookmarkCheck, ChevronRight, CircleDashed, Info, Package, ShoppingBag, Sparkles } from "lucide-react";
import { COOK_METHOD_LABEL, VERIFICATION_LABEL } from "@addon/domain";
import type { BuilderData } from "@/lib/api";
import { formatMinutes, formatQuantity, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FoodImage } from "@/components/common/food-image";
import { Button } from "@/components/ui/button";
import { MenuIntroSheet } from "@/components/cart/menu-intro-sheet";
import { useSavedStore } from "@/stores/saved-store";
import { CostSummary } from "./cost-summary";
import { IngredientOption } from "./ingredient-option";
import { QuantityStepper } from "./quantity-stepper";
import { StepSection } from "./step-section";
import { useMenuBuilder, type InitialComposition, type MenuBuilderModel } from "./use-menu-builder";

interface MenuBuilderProps {
  data: BuilderData;
  initialPackId: string;
  /** 등록 메뉴 구성으로 시작할 때 */
  initialVariantId?: string;
  /** 내 메뉴의 저장 구성을 이어서 수정할 때 */
  initialComposition?: InitialComposition;
}

export function MenuBuilder({ data, initialPackId, initialVariantId, initialComposition }: MenuBuilderProps) {
  const model = useMenuBuilder(data, initialPackId, initialVariantId, initialComposition);
  const { state, pack, groups, ingredientById, actions } = model;
  const extraIds = (list: typeof groups.sub) => list.filter((o) => o.ingredientId in state.quantities);

  // 첫 진입 시 선택된 기본 팩 카드가 보이도록 가로 스크롤 위치 조정 (세로 스크롤은 건드리지 않음)
  const packRail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const rail = packRail.current;
    const selected = rail?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (rail && selected) rail.scrollLeft = selected.offsetLeft - rail.offsetLeft - 20;
  }, []);

  return (
    <>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        <div className="space-y-4">
          {/* 1. 기본 팩 선택 */}
          <StepSection step={1} title="기본 팩 선택" description="메뉴의 바탕이 되는 기본 팩을 고르세요." done>
            <div ref={packRail} role="radiogroup" aria-label="기본 팩" className="scrollbar-none -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 md:-mx-6 md:px-6">
              {data.packs.map((p) => {
                const active = p.id === state.packId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => actions.selectPack(p.id)}
                    className={cn(
                      "w-[132px] shrink-0 overflow-hidden rounded-2xl text-left ring-1 transition-all",
                      active ? "bg-olive-soft/60 ring-2 ring-olive" : "bg-card ring-border hover:ring-olive/40",
                    )}
                  >
                    <FoodImage name={p.name} cookMethod={p.cookMethod} showLabel={false} className="aspect-[4/3] w-full" />
                    <span className="block p-2.5">
                      <span className="block truncate text-[13px] font-semibold text-foreground">{p.name}</span>
                      <span className="tabular block text-[11px] text-muted-foreground">
                        1인분 {formatWon(p.supplyPrice / p.servingsPerPack)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[12px] leading-relaxed text-muted-foreground">
              <Package className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                {pack.summary} · {pack.netWeightG}g · {pack.servingsPerPack}인분 ·{" "}
                <Link href={`/packs/${pack.slug}`} className="font-medium text-foreground underline underline-offset-2">
                  상세 보기
                </Link>
              </span>
            </p>
          </StepSection>

          {/* 2. 추가 고기 · 주재료 선택 */}
          <StepSection
            step={2}
            title="추가 고기 · 주재료 선택"
            description="메뉴의 이름이 되는 주재료를 하나 고르세요."
            done={state.mainId !== null}
          >
            <div className="space-y-2.5">
              {groups.main.map((o) => {
                const ing = ingredientById.get(o.ingredientId)!;
                return (
                  <IngredientOption
                    key={o.ingredientId}
                    ingredient={ing}
                    option={o}
                    quantity={state.mainId === o.ingredientId ? state.quantities[o.ingredientId] : undefined}
                    mode="radio"
                    name="main-addon"
                    onSelect={() => actions.selectMain(o.ingredientId)}
                    onQuantity={(d) => actions.changeQuantity(o.ingredientId, d)}
                  />
                );
              })}
            </div>
          </StepSection>

          {/* 3. 추가 재료 선택 */}
          <StepSection
            step={3}
            title="추가 재료 선택"
            description="두부, 채소, 밥·면 등 함께 넣을 재료를 고르세요."
            done={extraIds(groups.sub).length > 0}
            optional={!groups.sub.some((o) => o.required)}
          >
            <div className="space-y-2.5">
              {groups.sub.map((o) => (
                <IngredientOption
                  key={o.ingredientId}
                  ingredient={ingredientById.get(o.ingredientId)!}
                  option={o}
                  quantity={state.quantities[o.ingredientId]}
                  mode="checkbox"
                  name={`sub-${o.ingredientId}`}
                  onSelect={() => actions.toggleExtra(o.ingredientId)}
                  onQuantity={(d) => actions.changeQuantity(o.ingredientId, d)}
                />
              ))}
            </div>
          </StepSection>

          {/* 4. 조미료 및 조리 옵션 */}
          <StepSection
            step={4}
            title="조미료 및 조리 옵션"
            description="추가 조미료와 고명, 한 번에 조리할 인분 수를 확인하세요."
            done={extraIds(groups.seasoning).length > 0}
            optional
          >
            <div className="space-y-2.5">
              {groups.seasoning.map((o) => (
                <IngredientOption
                  key={o.ingredientId}
                  ingredient={ingredientById.get(o.ingredientId)!}
                  option={o}
                  quantity={state.quantities[o.ingredientId]}
                  mode="checkbox"
                  name={`seasoning-${o.ingredientId}`}
                  onSelect={() => actions.toggleExtra(o.ingredientId)}
                  onQuantity={(d) => actions.changeQuantity(o.ingredientId, d)}
                />
              ))}
            </div>

            <div className="mt-5 rounded-2xl bg-muted/70 p-4">
              <p className="text-[13px] font-semibold text-foreground">
                기본 팩 조리 · {COOK_METHOD_LABEL[pack.cookMethod]} 약 {formatMinutes(pack.baseCookMinutes)}
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-[13px] leading-relaxed text-muted-foreground">
                {pack.baseCookSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span>
                <span className="block text-[14px] font-semibold text-foreground">조리 인분 수</span>
                <span className="block text-[12px] text-muted-foreground">발주량·합계 원가 계산용</span>
              </span>
              <QuantityStepper
                value={state.servings}
                unit="인분"
                min={1}
                max={50}
                label="조리 인분 수"
                onChange={actions.setServings}
              />
            </div>
          </StepSection>

          {/* 5. 완성 메뉴 확인 */}
          <MenuPreview model={model} />
        </div>

        {/* 6. 예상 원가 — 데스크톱에서는 우측 고정 */}
        <div className="mt-4 lg:sticky lg:top-24 lg:mt-0">
          <CostSummary model={model} />
        </div>
      </div>

      <MobileCostBar model={model} />
    </>
  );
}

function MenuPreview({ model }: { model: MenuBuilderModel }) {
  const { state, pack, match, menuName, selection, ingredientById, variantsOfPack, actions } = model;
  const hasMain = state.mainId !== null;

  return (
    <StepSection step={5} title="완성 메뉴 확인" done={hasMain}>
      {!hasMain ? (
        <div className="rounded-2xl bg-muted/70 p-4 text-[13px] leading-relaxed text-muted-foreground">
          <p>2단계에서 주재료를 선택하면 완성 메뉴가 구성됩니다.</p>
          {variantsOfPack.length > 0 && (
            <>
              <p className="mt-3 font-medium text-foreground">이 팩으로 등록된 ADDON 메뉴</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {variantsOfPack.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => actions.applyVariant(v)}
                    className="h-9 rounded-full bg-card px-3.5 text-[13px] font-medium text-foreground ring-1 ring-border hover:ring-olive/50"
                  >
                    {v.name} 구성 불러오기
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex gap-4">
            <FoodImage
              name={menuName}
              cookMethod={pack.cookMethod}
              showLabel={false}
              className="size-[88px] shrink-0 rounded-2xl"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-olive">ADDON PLUS</p>
              <p className="mt-0.5 text-[20px] font-bold leading-snug text-foreground">{menuName}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {match.kind === "exact" ? (
                  <span className={cn("inline-flex items-center gap-1", match.variant.verification === "VERIFIED" && "text-forest")}>
                    {match.variant.verification === "VERIFIED" ? (
                      <BadgeCheck className="size-3.5" aria-hidden />
                    ) : (
                      <CircleDashed className="size-3.5" aria-hidden />
                    )}
                    등록 메뉴 · {VERIFICATION_LABEL[match.variant.verification]}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <CircleDashed className="size-3.5" aria-hidden />
                    사장님 구성 메뉴 · 검증 전
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* 구성 */}
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="메뉴 구성">
            <li className="inline-flex h-8 items-center rounded-full bg-olive-soft px-3 text-[12px] font-medium text-olive">
              {pack.name}
            </li>
            {selection.map((s) => (
              <li
                key={s.ingredientId}
                className="inline-flex h-8 items-center rounded-full bg-card px-3 text-[12px] text-foreground ring-1 ring-border"
              >
                + {ingredientById.get(s.ingredientId)?.name} {formatQuantity(s.quantity, s.unit)}
              </li>
            ))}
          </ul>

          {/* 등록 메뉴와의 관계 */}
          {match.kind === "exact" && (
            <Link
              href={`/menus/${match.variant.slug}`}
              className="mt-4 flex items-center justify-between rounded-2xl bg-forest-soft/70 p-4 text-[13px] text-forest hover:bg-forest-soft"
            >
              <span>
                <span className="block font-semibold">ADDON 등록 메뉴와 같은 구성입니다</span>
                <span className="block text-forest/75">조리 순서·플레이팅은 완성 가이드에서 확인하세요.</span>
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden />
            </Link>
          )}
          {match.kind === "similar" && (
            <div className="mt-4 rounded-2xl bg-olive-soft/60 p-4 text-[13px]">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <Sparkles className="size-4 text-olive" aria-hidden />
                등록 메뉴 ‘{match.variant.name}’와 비슷한 구성입니다
              </p>
              <p className="mt-1 text-muted-foreground">재료나 사용량이 달라 검증 정보가 적용되지 않습니다.</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => actions.applyVariant(match.variant)}
                className="mt-3 h-10 rounded-xl bg-card text-[13px]"
              >
                ‘{match.variant.name}’ 구성으로 맞추기
              </Button>
            </div>
          )}
          {match.kind === "none" && (
            <p className="mt-4 flex items-start gap-1.5 rounded-2xl bg-muted/70 p-4 text-[12px] leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              ADDON에 등록되지 않은 새로운 구성입니다. 조리법과 완성도는 매장에서 직접 확인이 필요합니다.
            </p>
          )}

          <BuilderActions model={model} />
        </>
      )}
    </StepSection>
  );
}

/** 구성 저장 · 장바구니 담기 */
function BuilderActions({ model }: { model: MenuBuilderModel }) {
  const { data, pack, selection, menuName, match, cost, state, basePackQuantity, compositionId } = model;
  const saveComposition = useSavedStore((s) => s.saveComposition);
  const updateComposition = useSavedStore((s) => s.updateComposition);
  // 저장 후 구성이 바뀌면 다시 저장할 수 있도록, 저장 당시 구성의 서명을 기억
  const signature = JSON.stringify([pack.id, selection]);
  // 이어서 수정: 불러온 상태 그대로면 이미 저장된 것으로 본다
  const [savedSignature, setSavedSignature] = useState<string | null>(() => (compositionId ? signature : null));
  // 새 구성을 한 번 저장한 뒤 다시 바꾸면 같은 항목을 갱신 (저장할 때마다 항목이 늘지 않게)
  const [targetId, setTargetId] = useState<string | null>(compositionId);
  const isSaved = savedSignature === signature;
  const idleLabel = targetId ? "변경 사항 저장" : "구성 저장";

  return (
    <div className="mt-5 border-t border-border/70 pt-4">
      <div className="grid grid-cols-[auto_1fr] gap-2.5">
        <button
          type="button"
          disabled={isSaved}
          onClick={() => {
            const input = {
              name: menuName,
              basePackId: pack.id,
              basePackName: pack.name,
              ingredients: selection,
              costPerServing: Math.round(cost.total),
              matchedMenuSlug: match.kind === "exact" ? match.variant.slug : null,
            };
            if (targetId) updateComposition(targetId, input);
            else setTargetId(saveComposition(input).id);
            setSavedSignature(signature);
          }}
          className={cn(
            "flex h-12 items-center justify-center gap-1.5 rounded-xl px-4 text-[14px] font-medium ring-1 transition-colors",
            isSaved ? "bg-forest-soft text-forest ring-forest/40" : "bg-card text-foreground ring-border hover:bg-muted",
          )}
        >
          {isSaved ? <BookmarkCheck className="size-[18px]" aria-hidden /> : <Bookmark className="size-[18px]" aria-hidden />}
          {isSaved ? "저장됨" : idleLabel}
        </button>
        <MenuIntroSheet
          menuName={menuName}
          pack={pack}
          basePackQuantity={basePackQuantity}
          ingredients={selection}
          ingredientInfo={data.ingredients}
          suppliers={data.suppliers}
          defaultServings={state.servings > 1 ? state.servings : 20}
          trigger={
            <button
              type="button"
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90"
            >
              <ShoppingBag className="size-[18px]" aria-hidden />
              장바구니 담기
            </button>
          }
        />
      </div>
      {isSaved && (
        <p role="status" className="mt-2 text-[12px] text-forest">
          내 메뉴에 저장되어 있습니다.{" "}
          <Link href="/my-menus?tab=custom" className="font-medium underline underline-offset-2">
            내 메뉴에서 보기
          </Link>
        </p>
      )}
    </div>
  );
}

/** 모바일 하단 고정 원가 바 (하단 네비게이션 바로 위) */
function MobileCostBar({ model }: { model: MenuBuilderModel }) {
  const { cost, menuName, state } = model;
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[35] border-t border-border/80 bg-card backdrop-blur-md lg:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 md:px-8">
        <div className="min-w-0">
          <p className="truncate text-[12px] text-muted-foreground">
            {state.mainId ? menuName : "주재료를 선택하세요"} · 1인분 예상 원가
          </p>
          <p className="tabular text-[20px] font-bold leading-tight text-foreground" aria-live="polite">
            {formatWon(cost.total)}
          </p>
        </div>
        <a
          href="#cost-summary"
          className="flex h-11 shrink-0 items-center rounded-xl bg-forest px-4 text-[14px] font-medium text-primary-foreground"
        >
          원가 상세
        </a>
      </div>
    </div>
  );
}
