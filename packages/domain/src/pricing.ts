/**
 * 판매가 추천 규칙 (AI 연결 전 기준 로직 — 화면에 그대로 공개한다)
 *
 *   목표가     = 원가 ÷ 목표 원가율(35%), 100원 단위 올림
 *   시장가     = 경쟁 메뉴 가격의 중앙값, 500원 단위 반올림
 *   추천가     = max(시장가, 목표가를 500원 단위로 올린 값)
 *     - 시장가로도 목표 원가율을 지킬 수 있으면 시장가를 추천
 *     - 시장가로는 목표 원가율을 넘으면 목표가 기준으로 추천 (시장 대비 높음을 안내)
 *   월 예상 이익 = (판매가 − 원가) × 일 판매량 × 영업일   ※ 재료비만 차감
 */
import { TARGET_COST_RATE, priceForTargetRate } from "./cost";

export const PRICE_UNIT = 500;

export function median(values: readonly number[]): number {
  if (values.length === 0) throw new Error("값이 없습니다");
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export type RecommendationBasis = "MARKET" | "COST_TARGET";

export interface PriceRecommendation {
  cost: number;
  targetPrice: number;
  marketMin: number;
  marketMax: number;
  marketMedian: number;
  marketPrice: number;
  recommendedPrice: number;
  basis: RecommendationBasis;
  costRate: number;
  profit: number;
}

export function recommendPrice(
  cost: number,
  competitorPrices: readonly number[],
  targetRate = TARGET_COST_RATE,
): PriceRecommendation {
  const targetPrice = priceForTargetRate(cost, targetRate);
  const marketMedian = median(competitorPrices);
  const marketPrice = Math.round(marketMedian / PRICE_UNIT) * PRICE_UNIT;
  const targetRounded = Math.ceil(targetPrice / PRICE_UNIT) * PRICE_UNIT;
  const basis: RecommendationBasis = marketPrice >= targetPrice ? "MARKET" : "COST_TARGET";
  const recommendedPrice = basis === "MARKET" ? marketPrice : targetRounded;
  return {
    cost,
    targetPrice,
    marketMin: Math.min(...competitorPrices),
    marketMax: Math.max(...competitorPrices),
    marketMedian,
    marketPrice,
    recommendedPrice,
    basis,
    costRate: cost / recommendedPrice,
    profit: recommendedPrice - cost,
  };
}

export interface MonthlyEstimate {
  revenue: number;
  ingredientCost: number;
  /** 재료비만 차감한 이익 (인건비·임대료·수수료 미포함) */
  grossProfit: number;
}

export function estimateMonthly(price: number, cost: number, dailySales: number, businessDays: number): MonthlyEstimate {
  const servings = dailySales * businessDays;
  return {
    revenue: price * servings,
    ingredientCost: cost * servings,
    grossProfit: (price - cost) * servings,
  };
}
