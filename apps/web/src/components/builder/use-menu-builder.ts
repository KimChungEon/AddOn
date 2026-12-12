"use client";

import { useCallback, useMemo, useState } from "react";
import {
  calculateMenuCost,
  composeMenuName,
  evaluatePrice,
  findMatchingVariant,
  priceForTargetRate,
  type BaseProduct,
  type MenuIngredient,
  type PackAddonOption,
} from "@addon/domain";
import type { BuilderData, BuilderVariant } from "@/lib/api";

/** 선택된 재료 → 1인분 사용량 */
type Quantities = Record<string, number>;

export interface BuilderState {
  packId: string;
  /** 주재료 (하나만) */
  mainId: string | null;
  /** 주재료를 포함한 선택 재료의 사용량 */
  quantities: Quantities;
  /** 조리 인분 수 (발주량 계산용) */
  servings: number;
  /** 사장님이 입력한 예상 판매가 */
  sellingPrice: number | null;
}

const clamp = (v: number, o: PackAddonOption) => Math.min(o.max, Math.max(o.min, v));

function initialQuantities(options: PackAddonOption[]): Quantities {
  return Object.fromEntries(options.filter((o) => o.required).map((o) => [o.ingredientId, o.defaultQuantity]));
}

/** 내 메뉴에 저장한 구성을 이어서 수정할 때의 시작 상태 */
export interface InitialComposition {
  id: string;
  ingredients: MenuIngredient[];
}

export function useMenuBuilder(
  data: BuilderData,
  initialPackId: string,
  initialVariantId?: string,
  initialComposition?: InitialComposition,
) {
  const ingredientById = useMemo(() => new Map(data.ingredients.map((i) => [i.id, i])), [data.ingredients]);
  const optionsOf = useCallback(
    (packId: string) => data.options.filter((o) => o.basePackId === packId),
    [data.options],
  );

  const [state, setState] = useState<BuilderState>(() => {
    // 완성 가이드에서 "이 구성으로 조정하기"로 들어온 경우 해당 메뉴 구성으로 시작
    // 내 메뉴에서 "이어서 수정"으로 들어온 경우 저장한 구성으로 시작
    const variant = data.variants.find((v) => v.id === initialVariantId && v.baseProductId === initialPackId);
    const start = initialComposition?.ingredients ?? variant?.ingredients;
    return {
      packId: initialPackId,
      mainId: start?.find((i) => i.role === "MAIN_ADDON")?.ingredientId ?? null,
      quantities: start
        ? Object.fromEntries(start.map((i) => [i.ingredientId, i.quantity]))
        : initialQuantities(optionsOf(initialPackId)),
      servings: 1,
      sellingPrice: null,
    };
  });

  const pack = data.packs.find((p) => p.id === state.packId) as BaseProduct;
  const options = useMemo(() => optionsOf(state.packId), [optionsOf, state.packId]);
  const optionById = useMemo(() => new Map(options.map((o) => [o.ingredientId, o])), [options]);

  const groups = useMemo(
    () => ({
      main: options.filter((o) => o.role === "MAIN_ADDON"),
      sub: options.filter((o) => o.role === "SUB_ADDON"),
      seasoning: options.filter((o) => o.role === "SEASONING" || o.role === "GARNISH"),
    }),
    [options],
  );

  /** 현재 선택을 MenuIngredient[] 로 (메뉴 저장·주문 시 그대로 사용 가능한 형태) */
  const selection: MenuIngredient[] = useMemo(
    () =>
      Object.entries(state.quantities).flatMap(([ingredientId, quantity]) => {
        const o = optionById.get(ingredientId);
        return o ? [{ ingredientId, quantity, unit: o.unit, role: o.role }] : [];
      }),
    [state.quantities, optionById],
  );

  const basePackQuantity = 1 / pack.servingsPerPack;
  const cost = useMemo(
    () => calculateMenuCost(pack, basePackQuantity, selection, (id) => ingredientById.get(id)),
    [pack, basePackQuantity, selection, ingredientById],
  );

  const match = useMemo(
    () => findMatchingVariant<BuilderVariant>(pack.id, selection, data.variants),
    [pack.id, selection, data.variants],
  );

  const mainName = state.mainId ? (ingredientById.get(state.mainId)?.name ?? null) : null;
  const menuName = match.kind === "exact" ? match.variant.name : composeMenuName(pack, mainName);
  const targetPrice = priceForTargetRate(cost.total);
  const evaluation = state.sellingPrice ? evaluatePrice(cost.total, state.sellingPrice) : null;
  const packsNeeded = Math.ceil((state.servings * basePackQuantity) - 1e-9);
  const variantsOfPack = data.variants.filter((v) => v.baseProductId === pack.id);

  // ── actions ─────────────────────────────
  const selectPack = useCallback(
    (packId: string) => {
      setState((s) => ({
        ...s,
        packId,
        mainId: null,
        quantities: initialQuantities(optionsOf(packId)),
      }));
      const slug = data.packs.find((p) => p.id === packId)?.slug;
      if (slug) window.history.replaceState(null, "", `?pack=${slug}`);
    },
    [data.packs, optionsOf],
  );

  const selectMain = useCallback(
    (ingredientId: string) => {
      setState((s) => {
        const q = { ...s.quantities };
        if (s.mainId) delete q[s.mainId];
        const o = optionById.get(ingredientId);
        if (o) q[ingredientId] = o.defaultQuantity;
        return { ...s, mainId: ingredientId, quantities: q };
      });
    },
    [optionById],
  );

  const toggleExtra = useCallback(
    (ingredientId: string) => {
      const o = optionById.get(ingredientId);
      if (!o || o.required) return;
      setState((s) => {
        const q = { ...s.quantities };
        if (ingredientId in q) delete q[ingredientId];
        else q[ingredientId] = o.defaultQuantity;
        return { ...s, quantities: q };
      });
    },
    [optionById],
  );

  const changeQuantity = useCallback(
    (ingredientId: string, direction: 1 | -1) => {
      const o = optionById.get(ingredientId);
      if (!o) return;
      setState((s) => {
        if (!(ingredientId in s.quantities)) return s;
        const next = clamp(Math.round((s.quantities[ingredientId] + direction * o.step) * 100) / 100, o);
        return { ...s, quantities: { ...s.quantities, [ingredientId]: next } };
      });
    },
    [optionById],
  );

  /** 등록된 ADDON 메뉴의 구성을 그대로 불러오기 */
  const applyVariant = useCallback((variant: BuilderVariant) => {
    setState((s) => ({
      ...s,
      mainId: variant.ingredients.find((i) => i.role === "MAIN_ADDON")?.ingredientId ?? null,
      quantities: Object.fromEntries(variant.ingredients.map((i) => [i.ingredientId, i.quantity])),
    }));
  }, []);

  const setServings = useCallback(
    (direction: 1 | -1) => setState((s) => ({ ...s, servings: Math.min(50, Math.max(1, s.servings + direction)) })),
    [],
  );

  const setSellingPrice = useCallback(
    (value: number | null) => setState((s) => ({ ...s, sellingPrice: value })),
    [],
  );

  return {
    data,
    /** 이어서 수정 중인 저장 구성 id (새 구성이면 null) */
    compositionId: initialComposition?.id ?? null,
    state,
    pack,
    groups,
    ingredientById,
    selection,
    cost,
    match,
    menuName,
    targetPrice,
    evaluation,
    packsNeeded,
    basePackQuantity,
    variantsOfPack,
    actions: { selectPack, selectMain, toggleExtra, changeQuantity, applyVariant, setServings, setSellingPrice },
  };
}

export type MenuBuilderModel = ReturnType<typeof useMenuBuilder>;
