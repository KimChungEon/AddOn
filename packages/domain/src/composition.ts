/**
 * ADDON PLUS 메뉴 구성 규칙
 * - 주재료(MAIN_ADDON)는 하나만 선택한다. 메뉴의 정체성을 결정한다.
 * - 같은 기본 팩 + 같은 주재료 조합의 등록 메뉴가 있으면 해당 메뉴로 연결한다.
 */
import type { BaseProduct, MenuIngredient, MenuVariant } from "./types";

export function composeMenuName(pack: Pick<BaseProduct, "dishName">, mainIngredientName: string | null): string {
  return mainIngredientName ? `${mainIngredientName} ${pack.dishName}` : `기본 ${pack.dishName}`;
}

export function mainIngredientIds(ingredients: readonly MenuIngredient[]): string[] {
  return ingredients.filter((i) => i.role === "MAIN_ADDON").map((i) => i.ingredientId);
}

export type VariantMatch<V> =
  | { kind: "none" }
  /** 기본 팩·주재료 같음, 부재료/사용량 동일 */
  | { kind: "exact"; variant: V }
  /** 기본 팩·주재료 같음, 부재료나 사용량이 다름 */
  | { kind: "similar"; variant: V };

type Matchable = Pick<MenuVariant, "baseProductId" | "ingredients">;

function sameIngredients(a: readonly MenuIngredient[], b: readonly MenuIngredient[]): boolean {
  if (a.length !== b.length) return false;
  const key = (i: MenuIngredient) => `${i.ingredientId}:${i.quantity}:${i.unit}`;
  const set = new Set(a.map(key));
  return b.every((i) => set.has(key(i)));
}

export function findMatchingVariant<V extends Matchable>(
  basePackId: string,
  selection: readonly MenuIngredient[],
  variants: readonly V[],
): VariantMatch<V> {
  const mains = mainIngredientIds(selection);
  if (mains.length === 0) return { kind: "none" };
  const candidates = variants.filter((v) => {
    if (v.baseProductId !== basePackId) return false;
    const vm = mainIngredientIds(v.ingredients);
    return vm.length === mains.length && vm.every((id) => mains.includes(id));
  });
  if (candidates.length === 0) return { kind: "none" };
  const exact = candidates.find((v) => sameIngredients(v.ingredients, selection));
  return exact ? { kind: "exact", variant: exact } : { kind: "similar", variant: candidates[0] };
}
