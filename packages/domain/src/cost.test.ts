import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateMenuCost,
  costRate,
  evaluatePrice,
  ingredientLineCost,
  priceForTargetRate,
  toBaseUnit,
} from "./cost";
import type { Ingredient } from "./types";

const pork: Ingredient = {
  id: "pork",
  slug: "pork",
  name: "삼겹살",
  category: "MEAT",
  supplierId: "s",
  packQuantity: 1,
  packUnit: "kg",
  packPrice: 14000,
};
const tofu: Ingredient = { ...pork, id: "tofu", name: "두부", packQuantity: 1000, packUnit: "g", packPrice: 3000 };
const lookup = (id: string) => [pork, tofu].find((i) => i.id === id);

test("단위 환산: kg → g, L → ml", () => {
  assert.deepEqual(toBaseUnit(1.5, "kg"), { quantity: 1500, unit: "g" });
  assert.deepEqual(toBaseUnit(0.5, "L"), { quantity: 500, unit: "ml" });
});

test("재료 원가: 1kg 14,000원 삼겹살 80g = 1,120원", () => {
  assert.equal(ingredientLineCost(pork, 80, "g"), 1120);
});

test("단위가 다르면 오류", () => {
  assert.throws(() => ingredientLineCost(pork, 1, "ea"));
});

test("메뉴 원가 = 기본팩 × 사용량 + Σ재료", () => {
  const r = calculateMenuCost({ supplyPrice: 4200 }, 0.5, [
    { ingredientId: "pork", quantity: 80, unit: "g", role: "MAIN_ADDON" },
    { ingredientId: "tofu", quantity: 60, unit: "g", role: "SUB_ADDON" },
  ], lookup);
  assert.equal(r.baseCost, 2100);
  assert.equal(r.addonCost, 1120 + 180);
  assert.equal(r.total, 3400);
});

test("없는 재료는 오류", () => {
  assert.throws(() =>
    calculateMenuCost({ supplyPrice: 1000 }, 1, [{ ingredientId: "x", quantity: 1, unit: "g", role: "SEASONING" }], lookup),
  );
});

test("원가율 / 목표가 / 평가", () => {
  assert.equal(costRate(3500, 10000), 0.35);
  assert.equal(costRate(1000, 0), null);
  assert.equal(priceForTargetRate(3400), 9800); // 3400/0.35 = 9714.28 → 9800
  const ok = evaluatePrice(3400, 10000);
  assert.equal(ok.meetsTarget, true);
  assert.equal(ok.profit, 6600);
  assert.equal(evaluatePrice(4000, 10000).meetsTarget, false); // 목표 초과는 그대로 표시
});
