/**
 * 원가 계산 — AI 추측이 아닌 고정 수식.
 *
 *   1인분 원가 = 기본팩 공급가 × 기본팩 사용량(팩)
 *              + Σ(재료 단가(원/기본단위) × 1인분 사용량(기본단위))
 *   원가율(%)  = 1인분 원가 ÷ 판매가 × 100
 *   목표가     = 1인분 원가 ÷ 목표 원가율   (100원 단위 올림)
 *   예상 이익  = 판매가 − 1인분 원가
 *
 * 35%는 사업 목표치일 뿐이며, 계산 결과가 목표를 넘으면 그대로 보여준다.
 */
import type { BaseProduct, BaseUnit, Ingredient, MenuIngredient, MenuVariant, Unit } from "./types";

/** ADDON 목표 재료 원가율 (사업 목표, 보장값 아님) */
export const TARGET_COST_RATE = 0.35;

const UNIT_FACTOR: Record<Unit, { base: BaseUnit; factor: number }> = {
  g: { base: "g", factor: 1 },
  kg: { base: "g", factor: 1000 },
  ml: { base: "ml", factor: 1 },
  L: { base: "ml", factor: 1000 },
  ea: { base: "ea", factor: 1 },
};

export function toBaseUnit(quantity: number, unit: Unit): { quantity: number; unit: BaseUnit } {
  const { base, factor } = UNIT_FACTOR[unit];
  return { quantity: quantity * factor, unit: base };
}

/** 재료의 기본 단위당 단가 (원/g, 원/ml, 원/ea) */
export function unitPrice(ingredient: Ingredient): { price: number; unit: BaseUnit } {
  const pack = toBaseUnit(ingredient.packQuantity, ingredient.packUnit);
  if (pack.quantity <= 0) throw new Error(`잘못된 구매 단위: ${ingredient.id}`);
  return { price: ingredient.packPrice / pack.quantity, unit: pack.unit };
}

export function ingredientLineCost(ingredient: Ingredient, quantity: number, unit: Unit): number {
  const up = unitPrice(ingredient);
  const used = toBaseUnit(quantity, unit);
  if (used.unit !== up.unit) {
    throw new Error(`단위 불일치: ${ingredient.name} (${used.unit} ↔ ${up.unit})`);
  }
  return up.price * used.quantity;
}

export interface CostLine {
  ingredientId: string;
  name: string;
  role: MenuIngredient["role"];
  quantity: number;
  unit: Unit;
  cost: number;
}

export interface MenuCostBreakdown {
  /** 기본 팩 원가 (1인분분) */
  baseCost: number;
  basePackQuantity: number;
  lines: CostLine[];
  addonCost: number;
  /** 1인분 총 원가 (원, 소수점 포함 — 표시 시 반올림) */
  total: number;
}

export function calculateMenuCost(
  basePack: Pick<BaseProduct, "supplyPrice">,
  basePackQuantity: number,
  ingredients: readonly MenuIngredient[],
  ingredientLookup: (id: string) => Ingredient | undefined,
): MenuCostBreakdown {
  const baseCost = basePack.supplyPrice * basePackQuantity;
  const lines: CostLine[] = ingredients.map((mi) => {
    const ing = ingredientLookup(mi.ingredientId);
    if (!ing) throw new Error(`재료를 찾을 수 없음: ${mi.ingredientId}`);
    return {
      ingredientId: ing.id,
      name: ing.name,
      role: mi.role,
      quantity: mi.quantity,
      unit: mi.unit,
      cost: ingredientLineCost(ing, mi.quantity, mi.unit),
    };
  });
  const addonCost = lines.reduce((sum, l) => sum + l.cost, 0);
  return { baseCost, basePackQuantity, lines, addonCost, total: baseCost + addonCost };
}

export function calculateVariantCost(
  variant: Pick<MenuVariant, "basePackQuantity" | "ingredients">,
  basePack: Pick<BaseProduct, "supplyPrice">,
  ingredientLookup: (id: string) => Ingredient | undefined,
): MenuCostBreakdown {
  return calculateMenuCost(basePack, variant.basePackQuantity, variant.ingredients, ingredientLookup);
}

/** 원가율 (0~1). 판매가가 0 이하이면 null */
export function costRate(cost: number, sellingPrice: number): number | null {
  if (sellingPrice <= 0) return null;
  return cost / sellingPrice;
}

/** 목표 원가율을 맞추기 위한 최소 판매가 (기본 100원 단위 올림) */
export function priceForTargetRate(cost: number, targetRate = TARGET_COST_RATE, roundTo = 100): number {
  if (targetRate <= 0 || targetRate >= 1) throw new Error("목표 원가율은 0과 1 사이여야 합니다");
  return Math.ceil(cost / targetRate / roundTo) * roundTo;
}

export interface PriceEvaluation {
  sellingPrice: number;
  cost: number;
  costRate: number | null;
  profit: number;
  meetsTarget: boolean;
}

export function evaluatePrice(cost: number, sellingPrice: number, targetRate = TARGET_COST_RATE): PriceEvaluation {
  const rate = costRate(cost, sellingPrice);
  return {
    sellingPrice,
    cost,
    costRate: rate,
    profit: sellingPrice - cost,
    meetsTarget: rate !== null && rate <= targetRate,
  };
}

/** 표시용 반올림 (원 단위) */
export function roundWon(value: number, unit = 10): number {
  return Math.round(value / unit) * unit;
}
