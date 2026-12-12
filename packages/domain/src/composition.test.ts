import { test } from "node:test";
import assert from "node:assert/strict";
import { composeMenuName, findMatchingVariant } from "./composition";
import type { MenuIngredient } from "./types";

const v = (id: string, pack: string, ingredients: MenuIngredient[]) => ({ id, baseProductId: pack, ingredients });
const pork: MenuIngredient = { ingredientId: "pork", quantity: 80, unit: "g", role: "MAIN_ADDON" };
const tofu: MenuIngredient = { ingredientId: "tofu", quantity: 60, unit: "g", role: "SUB_ADDON" };
const variants = [v("pork-kimchi", "kimchi", [pork, tofu]), v("pork-doenjang", "doenjang", [pork])];

test("메뉴명 조합", () => {
  assert.equal(composeMenuName({ dishName: "김치찌개" }, "삼겹살"), "삼겹살 김치찌개");
  assert.equal(composeMenuName({ dishName: "김치찌개" }, null), "기본 김치찌개");
});

test("주재료 없으면 매칭 없음", () => {
  assert.equal(findMatchingVariant("kimchi", [tofu], variants).kind, "none");
});

test("같은 팩 + 같은 구성 = exact", () => {
  const r = findMatchingVariant("kimchi", [tofu, pork], variants);
  assert.equal(r.kind, "exact");
  assert.ok(r.kind === "exact" && r.variant.id === "pork-kimchi");
});

test("사용량이 다르면 similar", () => {
  const r = findMatchingVariant("kimchi", [{ ...pork, quantity: 100 }, tofu], variants);
  assert.equal(r.kind, "similar");
});

test("다른 기본 팩의 메뉴와는 매칭하지 않음", () => {
  const r = findMatchingVariant("duruchigi", [pork], variants);
  assert.equal(r.kind, "none");
});
