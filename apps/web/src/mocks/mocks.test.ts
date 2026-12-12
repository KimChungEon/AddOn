/**
 * Mock Data 정합성 검사
 * - 완성 메뉴는 반드시 존재하는 기본 팩을 참조
 * - EASY PACK 메뉴 = EASY_PACK 팩 + 추가 재료 없음
 * - ADDON PLUS 메뉴 = BASE_PACK 팩 + 주재료 1개 + 조합 규칙 범위 내 사용량
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { PackAddonOption } from "@addon/domain";
import { baseProducts, ingredients, packAddonOptions } from "./catalog";
import { menus } from "./menus";

const packs = new Map(baseProducts.map((p) => [p.id, p]));
const ingIds = new Set(ingredients.map((i) => i.id));

test("slug 중복 없음", () => {
  for (const list of [menus, baseProducts, ingredients]) {
    const slugs = list.map((x) => x.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  }
});

test("조합 규칙의 재료·팩이 실제로 존재", () => {
  for (const o of packAddonOptions) {
    assert.ok(packs.get(o.basePackId)?.kind === "BASE_PACK", o.basePackId);
    assert.ok(ingIds.has(o.ingredientId), o.ingredientId);
    assert.ok(o.min <= o.defaultQuantity && o.defaultQuantity <= o.max, `${o.basePackId}/${o.ingredientId}`);
  }
});

for (const m of menus) {
  test(`메뉴 구조: ${m.name}`, () => {
    const pack = packs.get(m.baseProductId);
    assert.ok(pack, "기본 팩 없음");
    if (m.type === "EASY_PACK") {
      assert.equal(pack.kind, "EASY_PACK");
      assert.equal(m.ingredients.length, 0, "EASY PACK 은 추가 재료가 없어야 함");
      return;
    }
    assert.equal(pack.kind, "BASE_PACK");
    assert.equal(m.basePackQuantity, 1 / pack.servingsPerPack, "1인분 = 팩 1/인분수");
    assert.equal(m.ingredients.filter((i) => i.role === "MAIN_ADDON").length, 1, "주재료는 1개");
    for (const mi of m.ingredients) {
      const o: PackAddonOption | undefined = packAddonOptions.find((x) => x.basePackId === pack.id && x.ingredientId === mi.ingredientId);
      assert.ok(o, `조합 규칙에 없는 재료: ${mi.ingredientId}`);
      assert.equal(o.role, mi.role, `역할 불일치: ${mi.ingredientId}`);
      assert.equal(o.unit, mi.unit);
      assert.ok(o.min <= mi.quantity && mi.quantity <= o.max, `범위 밖: ${mi.ingredientId} ${mi.quantity}`);
    }
    for (const o of packAddonOptions.filter((x) => x.basePackId === pack.id && x.required)) {
      assert.ok(m.ingredients.some((i) => i.ingredientId === o.ingredientId), `필수 재료 누락: ${o.ingredientId}`);
    }
  });
}
