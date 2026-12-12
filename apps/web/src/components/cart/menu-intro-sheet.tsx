"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Info, X } from "lucide-react";
import { planPurchase, type BaseProduct, type Ingredient, type MenuIngredient, type Supplier } from "@addon/domain";
import { isMenuCartIngredient } from "@/lib/cart";
import { formatQuantity, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore, type CartLineInput } from "@/stores/cart-store";
import { QuantityStepper } from "@/components/builder/quantity-stepper";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export interface MenuIntroSheetProps {
  menuName: string;
  pack: BaseProduct;
  basePackQuantity: number;
  ingredients: MenuIngredient[];
  /** 메뉴 재료 정보 (직렬화 가능한 배열) */
  ingredientInfo: Ingredient[];
  suppliers: Supplier[];
  defaultServings?: number;
  trigger: React.ReactNode;
}

const QUICK_SERVINGS = [10, 20, 30, 50];

function formatAmount(quantity: number, unit: string): string {
  if (unit === "g" && quantity >= 1000) return `${+(quantity / 1000).toFixed(2)}kg`;
  if (unit === "ml" && quantity >= 1000) return `${+(quantity / 1000).toFixed(2)}L`;
  return formatQuantity(quantity, unit);
}

/**
 * 메뉴 도입 상품 담기 — 조리 인분 수 기준 발주량 계산 후 "메뉴 도입" 장바구니에 담는다.
 * 육류·수산 주요 재료만 함께 담고, 채소·기타 식자재는 식자재 구매에서 별도로 담도록 안내한다.
 */
export function MenuIntroSheet(props: MenuIntroSheetProps) {
  const { menuName, pack, basePackQuantity, ingredients, ingredientInfo, suppliers, defaultServings = 20, trigger } = props;
  const [open, setOpen] = useState(false);
  const [servings, setServings] = useState(defaultServings);
  const [added, setAdded] = useState(false);
  const add = useCartStore((s) => s.add);

  const byId = useMemo(() => new Map(ingredientInfo.map((i) => [i.id, i])), [ingredientInfo]);
  const supplierName = (id: string) => suppliers.find((s) => s.id === id)?.name ?? "협력업체";

  const plan = useMemo(
    () => planPurchase(servings, pack, basePackQuantity, ingredients, (id) => byId.get(id)),
    [servings, pack, basePackQuantity, ingredients, byId],
  );
  const mainLines = plan.lines.filter((l) => isMenuCartIngredient(l.ingredient));
  const separateLines = plan.lines.filter((l) => !isMenuCartIngredient(l.ingredient));
  const total = plan.packCost + mainLines.reduce((s, l) => s + l.cost, 0);

  const handleAdd = () => {
    const inputs: CartLineInput[] = [
      {
        section: "menu",
        productType: "PACK",
        productId: pack.id,
        name: pack.name,
        spec: `${pack.netWeightG}g · ${pack.servingsPerPack}인분`,
        supplierId: pack.manufacturerId,
        supplierName: supplierName(pack.manufacturerId),
        unitPrice: pack.supplyPrice,
        quantity: plan.packs,
        menuNames: [menuName],
      },
      ...mainLines.map(
        (l): CartLineInput => ({
          section: "menu",
          productType: "INGREDIENT",
          productId: l.ingredient.id,
          name: l.ingredient.name,
          spec: [formatQuantity(l.ingredient.packQuantity, l.ingredient.packUnit), l.ingredient.origin].filter(Boolean).join(" · "),
          supplierId: l.ingredient.supplierId,
          supplierName: supplierName(l.ingredient.supplierId),
          unitPrice: l.ingredient.packPrice,
          quantity: l.units,
          menuNames: [menuName],
        }),
      ),
    ];
    add(inputs);
    setAdded(true);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setAdded(false);
      }}
    >
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-h-[88dvh] w-full max-w-lg gap-0 overflow-y-auto rounded-t-3xl bg-background p-0 pb-safe"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border/70 bg-background px-5 pb-3 pt-5">
          <div>
            <SheetTitle className="text-[18px] font-bold text-foreground">도입 상품 담기</SheetTitle>
            <SheetDescription className="mt-0.5 text-[13px] text-muted-foreground">{menuName}</SheetDescription>
          </div>
          <SheetClose className="-mr-2 -mt-1 flex size-11 items-center justify-center rounded-full hover:bg-muted" aria-label="닫기">
            <X className="size-5" aria-hidden />
          </SheetClose>
        </div>

        {added ? (
          <div className="px-5 py-8 text-center">
            <CheckCircle2 className="mx-auto size-12 text-forest" strokeWidth={1.5} aria-hidden />
            <p className="mt-3 text-[17px] font-bold text-foreground">장바구니에 담았습니다</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {servings}인분 기준 · 메뉴 도입 상품 {1 + mainLines.length}종
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <SheetClose className="h-12 rounded-xl text-[14px] font-medium ring-1 ring-border hover:bg-muted">계속 보기</SheetClose>
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="flex h-12 items-center justify-center rounded-xl bg-forest text-[14px] font-medium text-primary-foreground"
              >
                장바구니 보기
              </Link>
            </div>
          </div>
        ) : (
          <div className="px-5 py-5">
            {/* 조리 인분 수 */}
            <div className="flex items-center justify-between gap-3">
              <span>
                <span className="block text-[14px] font-semibold text-foreground">도입할 조리 인분 수</span>
                <span className="block text-[12px] text-muted-foreground">발주량을 구매 단위로 올림 계산합니다</span>
              </span>
              <QuantityStepper
                value={servings}
                unit="인분"
                min={1}
                max={500}
                label="도입 인분 수"
                onChange={(d) => setServings((v) => Math.min(500, Math.max(1, v + d)))}
              />
            </div>
            <div className="mt-3 flex gap-2">
              {QUICK_SERVINGS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setServings(n)}
                  aria-pressed={servings === n}
                  className={cn(
                    "h-9 flex-1 rounded-full text-[13px] font-medium ring-1 transition-colors",
                    servings === n ? "bg-forest-soft text-forest ring-forest/40" : "bg-card text-foreground/80 ring-border",
                  )}
                >
                  {n}인분
                </button>
              ))}
            </div>

            {/* 담을 상품 */}
            <h3 className="mb-2 mt-6 text-[13px] font-semibold text-foreground">메뉴 도입 상품</h3>
            <ul className="divide-y divide-border/60 rounded-2xl bg-card px-4 ring-1 ring-border/60">
              <li className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-foreground">{pack.name}</span>
                  <span className="block text-[12px] text-muted-foreground">
                    {supplierName(pack.manufacturerId)} · {pack.servingsPerPack}인분 팩
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="tabular block text-[14px] font-semibold text-foreground">{plan.packs}팩</span>
                  <span className="tabular block text-[12px] text-muted-foreground">{formatWon(plan.packCost)}</span>
                </span>
              </li>
              {mainLines.map((l) => (
                <li key={l.ingredient.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block text-[14px] font-semibold text-foreground">{l.ingredient.name}</span>
                    <span className="block text-[12px] text-muted-foreground">
                      필요 {formatAmount(l.needed, l.unit)} → {formatQuantity(l.ingredient.packQuantity, l.ingredient.packUnit)} 단위
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="tabular block text-[14px] font-semibold text-foreground">× {l.units}</span>
                    <span className="tabular block text-[12px] text-muted-foreground">{formatWon(l.cost)}</span>
                  </span>
                </li>
              ))}
            </ul>

            {separateLines.length > 0 && (
              <div className="mt-4 rounded-2xl bg-muted/70 p-4">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
                  <Info className="size-4 text-muted-foreground" aria-hidden />
                  식자재 구매에서 별도로 준비하세요
                </p>
                <ul className="mt-2 space-y-1 text-[13px] text-muted-foreground">
                  {separateLines.map((l) => (
                    <li key={l.ingredient.id} className="flex justify-between">
                      <span>{l.ingredient.name}</span>
                      <span className="tabular">필요 {formatAmount(l.needed, l.unit)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[12px] text-muted-foreground">
                  채소·두부·양념 등은 매장 재고를 고려해 직접 담을 수 있도록 메뉴 도입 상품에 포함하지 않습니다.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-baseline justify-between">
              <span className="text-[13px] text-muted-foreground">담을 금액 (샘플 공급가)</span>
              <span className="tabular text-[20px] font-bold text-foreground">{formatWon(total)}</span>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="mt-3 h-12 w-full rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90"
            >
              장바구니에 담기
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
