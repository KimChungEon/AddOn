/**
 * 메뉴 도입 발주량 계산
 *
 *   필요 기본 팩 = ⌈조리 인분 × 1인분당 팩 사용량⌉
 *   재료 필요량  = 1인분 사용량 × 조리 인분            (기본 단위 g / ml / ea)
 *   구매 수량    = ⌈재료 필요량 ÷ 구매 단위 수량⌉      (예: 1.6kg 필요 → 1kg × 2)
 */
import { toBaseUnit } from "./cost";
import type { BaseProduct, BaseUnit, Ingredient, MenuIngredient } from "./types";

const EPS = 1e-9;

export interface PurchaseLine {
  ingredient: Ingredient;
  role: MenuIngredient["role"];
  /** 필요한 총량 (기본 단위) */
  needed: number;
  unit: BaseUnit;
  /** 구매 단위 1개의 양 (기본 단위) */
  packSize: number;
  /** 구매할 단위 개수 */
  units: number;
  /** 구매 금액 = 단위 개수 × 구매 단위 공급가 */
  cost: number;
}

export interface PurchasePlan {
  servings: number;
  packs: number;
  packCost: number;
  lines: PurchaseLine[];
}

export function planPurchase(
  servings: number,
  pack: Pick<BaseProduct, "supplyPrice">,
  basePackQuantity: number,
  ingredients: readonly MenuIngredient[],
  lookup: (id: string) => Ingredient | undefined,
): PurchasePlan {
  if (!Number.isInteger(servings) || servings < 1) throw new Error("조리 인분은 1 이상의 정수여야 합니다");
  const packs = Math.ceil(servings * basePackQuantity - EPS);
  const lines = ingredients.map((mi) => {
    const ingredient = lookup(mi.ingredientId);
    if (!ingredient) throw new Error(`재료를 찾을 수 없음: ${mi.ingredientId}`);
    const per = toBaseUnit(mi.quantity, mi.unit);
    const size = toBaseUnit(ingredient.packQuantity, ingredient.packUnit);
    if (per.unit !== size.unit) throw new Error(`단위 불일치: ${ingredient.name}`);
    const needed = per.quantity * servings;
    const units = Math.ceil(needed / size.quantity - EPS);
    return { ingredient, role: mi.role, needed, unit: per.unit, packSize: size.quantity, units, cost: units * ingredient.packPrice };
  });
  return { servings, packs, packCost: packs * pack.supplyPrice, lines };
}
