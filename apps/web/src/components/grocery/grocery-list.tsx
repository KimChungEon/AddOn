"use client";

import Link from "next/link";
import { Box, Carrot, Droplets, Egg, Minus, Plus, ShoppingBag, type LucideIcon } from "lucide-react";
import { unitPrice } from "@addon/domain";
import type { GroceryCategory, GroceryItem } from "@/lib/api";
import { formatQuantity, formatUnitPrice, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { lineKey, useCartStore, type CartLineInput } from "@/stores/cart-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

const CATEGORY_ICON: Record<GroceryCategory, LucideIcon> = {
  vegetable: Carrot,
  seasoning: Droplets,
  other: Egg,
  supply: Box,
};

function toCartInput(item: GroceryItem): CartLineInput {
  const { ingredient, supplier } = item;
  return {
    section: "grocery",
    productType: "INGREDIENT",
    productId: ingredient.id,
    name: ingredient.name,
    spec: [ingredient.spec ?? formatQuantity(ingredient.packQuantity, ingredient.packUnit), ingredient.origin].filter(Boolean).join(" · "),
    supplierId: ingredient.supplierId,
    supplierName: supplier?.name ?? "협력업체",
    unitPrice: ingredient.packPrice,
    quantity: 1,
    menuNames: [],
  };
}

export function GroceryList({ items }: { items: GroceryItem[] }) {
  const hydrated = useStoresHydrated();
  const lines = useCartStore((s) => s.lines);
  const { add, setQuantity, remove } = useCartStore.getState();
  const groceryLines = lines.filter((l) => l.section === "grocery");
  const grocerySubtotal = groceryLines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const { ingredient, supplier, category } = item;
          const Icon = CATEGORY_ICON[category];
          const key = lineKey({ section: "grocery", productType: "INGREDIENT", productId: ingredient.id });
          const inCart = hydrated ? lines.find((l) => l.key === key) : undefined;
          const up = unitPrice(ingredient);
          return (
            <li key={ingredient.id} className="flex gap-3.5 rounded-2xl bg-card p-3.5 shadow-soft ring-1 ring-border/60">
              <span className="flex size-[72px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#efe4d3] to-[#e4d3bb] text-brown/50">
                <Icon className="size-7" strokeWidth={1.4} aria-hidden />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate text-[15px] font-semibold text-foreground">{ingredient.name}</p>
                <p className="truncate text-[12px] text-muted-foreground">
                  {[ingredient.spec ?? formatQuantity(ingredient.packQuantity, ingredient.packUnit), ingredient.origin]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="truncate text-[11px] text-muted-foreground/80">{supplier?.name} 배송</p>
                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                  <span>
                    <span className="tabular block text-[16px] font-bold text-foreground">{formatWon(ingredient.packPrice)}</span>
                    {up.unit !== "ea" && (
                      <span className="tabular block text-[11px] text-muted-foreground">{formatUnitPrice(up.price, up.unit)}</span>
                    )}
                  </span>
                  {inCart ? (
                    <div
                      role="group"
                      aria-label={`${ingredient.name} 수량`}
                      className="flex items-center rounded-full bg-forest-soft ring-1 ring-forest/30"
                    >
                      <button
                        type="button"
                        aria-label={inCart.quantity === 1 ? `${ingredient.name} 빼기` : `${ingredient.name} 줄이기`}
                        onClick={() => (inCart.quantity === 1 ? remove(key) : setQuantity(key, inCart.quantity - 1))}
                        className="flex size-10 items-center justify-center rounded-full text-forest"
                      >
                        <Minus className="size-4" aria-hidden />
                      </button>
                      <output className="tabular min-w-6 text-center text-[14px] font-bold text-forest">{inCart.quantity}</output>
                      <button
                        type="button"
                        aria-label={`${ingredient.name} 늘리기`}
                        onClick={() => setQuantity(key, inCart.quantity + 1)}
                        className="flex size-10 items-center justify-center rounded-full text-forest"
                      >
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!hydrated}
                      onClick={() => add([toCartInput(item)])}
                      aria-label={`${ingredient.name} 담기`}
                      className="h-10 rounded-full px-4 text-[13px] font-semibold text-forest ring-1 ring-forest/40 hover:bg-forest-soft disabled:opacity-50"
                    >
                      담기
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* 담은 식자재 요약 바 */}
      {groceryLines.length > 0 && hydrated && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[35] border-t border-border/80 bg-card backdrop-blur-md md:bottom-0">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 md:px-8">
            <p className="min-w-0 text-[13px] text-muted-foreground">
              식자재 <span className="tabular font-semibold text-foreground">{groceryLines.length}</span>종 ·{" "}
              <span className="tabular text-[16px] font-bold text-foreground">{formatWon(grocerySubtotal)}</span>
            </p>
            <Link
              href="/cart"
              className={cn("flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-forest px-4 text-[14px] font-medium text-primary-foreground")}
            >
              <ShoppingBag className="size-4" aria-hidden />
              장바구니 보기
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
