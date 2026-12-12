import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateMonthly, median, recommendPrice } from "./pricing";

test("중앙값", () => {
  assert.equal(median([9000, 8000, 10000]), 9000);
  assert.equal(median([8000, 9000, 10000, 11000]), 9500);
  assert.throws(() => median([]));
});

test("시장가로 목표 원가율을 지킬 수 있으면 시장가 추천", () => {
  // 원가 3,452.5 → 목표가 9,900 / 경쟁 중앙값 10,000
  const r = recommendPrice(3452.5, [9000, 9500, 10000, 10500, 11000]);
  assert.equal(r.targetPrice, 9900);
  assert.equal(r.marketPrice, 10000);
  assert.equal(r.basis, "MARKET");
  assert.equal(r.recommendedPrice, 10000);
  assert.equal(r.profit, 6547.5);
  assert.ok(r.costRate <= 0.35);
});

test("시장가로는 목표 원가율 초과 → 목표가(500원 올림) 추천", () => {
  // 원가 4,000 → 목표가 11,500 / 중앙값 9,000
  const r = recommendPrice(4000, [8500, 9000, 9500]);
  assert.equal(r.targetPrice, 11500);
  assert.equal(r.basis, "COST_TARGET");
  assert.equal(r.recommendedPrice, 11500);
  assert.equal(r.marketMin, 8500);
  assert.equal(r.marketMax, 9500);
});

test("시장가 500원 단위 반올림", () => {
  const r = recommendPrice(1000, [9200, 9300, 9400]); // 중앙값 9,300 → 9,500
  assert.equal(r.marketPrice, 9500);
});

test("월 예상 (재료비만 차감)", () => {
  const m = estimateMonthly(10000, 3500, 30, 26);
  assert.equal(m.revenue, 7_800_000);
  assert.equal(m.ingredientCost, 2_730_000);
  assert.equal(m.grossProfit, 5_070_000);
});
