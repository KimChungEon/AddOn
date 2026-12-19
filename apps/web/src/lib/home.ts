/**
 * 홈 화면 계산 (서버·클라이언트 공용 — "use client" 아님)
 */
import { TARGET_COST_RATE, recommendPrice } from "@addon/domain";
import type { AnalysisContext, HomeFeed } from "@/lib/api";

/**
 * "내 상권 추천 메뉴" — 홈 추천 메뉴 중, AI 가격 분석의 기준 상권(분석 화면 기본값과 같은 첫 상권)에서
 * 권장 판매가 기준 재료 원가율이 목표(35%) 이하로 예상되는 메뉴. 목표치일 뿐 보장값이 아니다.
 */
export function recommendedWithinTarget(feed: Pick<HomeFeed, "recommended">, context: AnalysisContext) {
  const area = context.areas[0];
  const byId = new Map(context.menus.map((m) => [m.id, m]));
  const menus = feed.recommended.flatMap(({ menu }) => {
    const target = byId.get(menu.id);
    const prices = area ? (context.competitors[area.id]?.[menu.id] ?? []).map((c) => c.price) : [];
    if (!target || prices.length === 0) return [];
    const r = recommendPrice(target.cost, prices);
    return r.costRate <= TARGET_COST_RATE + 1e-9 ? [{ menu, costRate: r.costRate }] : [];
  });
  return { areaName: area?.name ?? null, menus };
}

/**
 * 임시 이미지 (Wikimedia Commons 자유 라이선스 — public/images/CREDITS.md).
 * 실제 메뉴 사진이 아니므로 화면에 항상 "임시 이미지"로 표시한다. 실제 사진을 받으면 데이터의 imageUrl 로 옮긴다.
 */
export const TEMP_MENU_IMAGES: Record<string, string> = {
  "pork-belly-kimchi-stew": "/images/menus/pork-belly-kimchi-stew.jpg",
  "pork-belly-duruchigi": "/images/menus/pork-belly-duruchigi.jpg",
  "chadol-doenjang-sulbap": "/images/menus/chadol-doenjang-sulbap.jpg",
  "microwave-tteokbokki": "/images/menus/microwave-tteokbokki.jpg",
};
export const TEMP_PACK_IMAGES: Record<string, string> = {
  "kimchi-stew-pack": "/images/packs/kimchi-stew-pack.jpg",
};
