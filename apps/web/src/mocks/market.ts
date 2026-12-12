/**
 * ⚠️ MOCK DATA — 상권 분석 샘플.
 *
 * - 매장 정보, 상권 특성, 경쟁 매장 가격은 모두 가상의 값입니다.
 * - 실제 시장조사·AI 분석 결과가 아니며, 경쟁 매장은 익명(인근 매장 A~E)으로만 표기합니다.
 * - AI 분석 연결 시 lib/api/market.ts 의 저장소만 교체합니다.
 */
import type { MarketArea, StoreProfile } from "@/lib/api/types";

export const sampleStore: StoreProfile = {
  name: "샘플 매장",
  category: "한식 · 찌개/백반",
  address: "서울 마포구 (샘플 주소)",
  seats: 32,
};

export const marketAreas: MarketArea[] = [
  {
    id: "office",
    name: "오피스 상권",
    locationHint: "역세권 업무지구",
    customers: "20~40대 직장인",
    peak: "평일 점심 11:30~13:00",
    footTraffic: "높음",
    competition: "높음",
    priceIndex: 1,
    defaultDailySales: 40,
    note: "점심 회전율이 중요해 조리 시간이 짧은 메뉴가 유리합니다.",
  },
  {
    id: "campus",
    name: "대학가 상권",
    locationHint: "대학교 정문 인근",
    customers: "20대 학생",
    peak: "평일 점심·저녁",
    footTraffic: "높음",
    competition: "높음",
    priceIndex: 0.88,
    defaultDailySales: 35,
    note: "가격 민감도가 높아 시장가보다 높은 메뉴는 판매량이 줄 수 있습니다.",
  },
  {
    id: "residential",
    name: "주거지 상권",
    locationHint: "아파트 단지 상가",
    customers: "30~50대 가족 단위",
    peak: "저녁·주말",
    footTraffic: "보통",
    competition: "보통",
    priceIndex: 0.95,
    defaultDailySales: 25,
    note: "포장·배달 비중이 높아 식은 뒤에도 품질이 유지되는 메뉴가 유리합니다.",
  },
];

/** 오피스 상권 기준 경쟁 메뉴 가격 (상권별로 priceIndex 를 곱해 500원 단위 반올림) */
const officeCompetitorPrices: Record<string, number[]> = {
  "mv-pork-belly-kimchi-stew": [9000, 9500, 10000, 10000, 11000],
  "mv-pork-neck-kimchi-stew": [9000, 9500, 10000, 10500],
  "mv-saury-kimchi-stew": [8500, 9000, 9500, 10000],
  "mv-chadol-doenjang-rice": [10000, 11000, 12000, 12000],
  "mv-usamgyeop-doenjang-stew": [9000, 9500, 10000, 11000],
  "mv-pork-belly-duruchigi": [10000, 11000, 12000, 13000],
  "mv-pork-neck-duruchigi": [10000, 11000, 11000, 12000],
  "mv-tofu-kimchi": [13000, 15000, 16000, 18000],
  "mv-shrimp-rose-pasta": [13000, 14000, 15000, 16000],
  "mv-bacon-rose-pasta": [12000, 13000, 14000, 15000],
  "mv-pork-jjajang-rice": [8000, 8500, 9000, 9500],
  "mv-easy-tteokbokki": [5000, 5500, 6000, 6500],
  "mv-easy-tonkatsu": [9000, 9500, 10000, 11000],
  "mv-easy-yukgaejang": [9000, 10000, 10000, 11000],
  "mv-easy-kimchi-fried-rice": [7000, 7500, 8000, 9000],
};

const DISTANCES = [120, 240, 310, 450, 600];

export function competitorPricesFor(areaId: string, menuId: string) {
  const area = marketAreas.find((a) => a.id === areaId);
  const base = officeCompetitorPrices[menuId] ?? [];
  if (!area) return [];
  return base.map((p, i) => ({
    label: `인근 매장 ${String.fromCharCode(65 + i)}`,
    distanceM: DISTANCES[i],
    price: Math.round((p * area.priceIndex) / 500) * 500,
  }));
}

export const hasCompetitorData = (menuId: string) => menuId in officeCompetitorPrices;
