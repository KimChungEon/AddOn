import { test } from "node:test";
import assert from "node:assert/strict";
import { planPurchase } from "./purchase";
import type { Ingredient } from "./types";

const base = { supplierId: "s", category: "MEAT" as const };
const pork: Ingredient = { ...base, id: "pork", slug: "pork", name: "삼겹살", packQuantity: 1, packUnit: "kg", packPrice: 14000 };
const rice: Ingredient = { ...base, id: "rice", slug: "rice", name: "공기밥", category: "GRAIN_NOODLE", packQuantity: 1, packUnit: "ea", packPrice: 650 };
const lookup = (id: string) => [pork, rice].find((i) => i.id === id);

test("20인분: 2인분 팩 10팩, 삼겹살 1.6kg → 1kg × 2", () => {
  const p = planPurchase(20, { supplyPrice: 4200 }, 0.5, [{ ingredientId: "pork", quantity: 80, unit: "g", role: "MAIN_ADDON" }], lookup);
  assert.equal(p.packs, 10);
  assert.equal(p.packCost, 42000);
  assert.equal(p.lines[0].needed, 1600);
  assert.equal(p.lines[0].units, 2);
  assert.equal(p.lines[0].cost, 28000);
});

test("홀수 인분은 팩 올림, 딱 맞으면 올리지 않음", () => {
  assert.equal(planPurchase(3, { supplyPrice: 1 }, 0.5, [], lookup).packs, 2);
  const p = planPurchase(25, { supplyPrice: 1 }, 0.5, [{ ingredientId: "pork", quantity: 40, unit: "g", role: "MAIN_ADDON" }], lookup);
  assert.equal(p.lines[0].needed, 1000);
  assert.equal(p.lines[0].units, 1); // 정확히 1kg
});

test("개수 단위 재료", () => {
  const p = planPurchase(7, { supplyPrice: 1 }, 1, [{ ingredientId: "rice", quantity: 1, unit: "ea", role: "SUB_ADDON" }], lookup);
  assert.equal(p.packs, 7);
  assert.equal(p.lines[0].units, 7);
});

test("잘못된 인분", () => {
  assert.throws(() => planPurchase(0, { supplyPrice: 1 }, 1, [], lookup));
  assert.throws(() => planPurchase(1.5, { supplyPrice: 1 }, 1, [], lookup));
});
