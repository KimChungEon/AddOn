/**
 * 장바구니 규칙 (샘플 정책)
 */
import type { Ingredient } from "@addon/domain";
import type { CartLine } from "@/stores/cart-store";

/** 메뉴 도입 장바구니에 자동으로 담는 주요 재료 — 육류·수산. 채소·기타 식자재는 식자재 구매에서 별도로. */
export function isMenuCartIngredient(ingredient: Pick<Ingredient, "category">): boolean {
  return ingredient.category === "MEAT" || ingredient.category === "SEAFOOD";
}

/** 샘플 배송비 정책: 협력업체별 3,000원, 업체별 주문 50,000원 이상 무료 */
export const SHIPPING_FEE = 3000;
export const FREE_SHIPPING_THRESHOLD = 50000;

export interface SupplierGroup {
  supplierId: string;
  supplierName: string;
  lines: CartLine[];
  subtotal: number;
  shippingFee: number;
}

export interface CartSummary {
  menuSubtotal: number;
  grocerySubtotal: number;
  groups: SupplierGroup[];
  shippingTotal: number;
  total: number;
  itemCount: number;
}

export function summarizeCart(lines: readonly CartLine[]): CartSummary {
  const sum = (ls: readonly CartLine[]) => ls.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const bySupplier = new Map<string, CartLine[]>();
  for (const l of lines) bySupplier.set(l.supplierId, [...(bySupplier.get(l.supplierId) ?? []), l]);
  const groups = [...bySupplier.entries()].map(([supplierId, ls]) => {
    const subtotal = sum(ls);
    return {
      supplierId,
      supplierName: ls[0].supplierName,
      lines: ls,
      subtotal,
      shippingFee: subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE,
    };
  });
  const menuSubtotal = sum(lines.filter((l) => l.section === "menu"));
  const grocerySubtotal = sum(lines.filter((l) => l.section === "grocery"));
  const shippingTotal = groups.reduce((s, g) => s + g.shippingFee, 0);
  return {
    menuSubtotal,
    grocerySubtotal,
    groups,
    shippingTotal,
    total: menuSubtotal + grocerySubtotal + shippingTotal,
    itemCount: lines.length,
  };
}
