import { calculateVariantCost } from "@addon/domain";
import { baseProducts, ingredients } from "@/mocks/catalog";
import { competitorPricesFor, hasCompetitorData, marketAreas, sampleStore } from "@/mocks/market";
import { menus } from "@/mocks/menus";
import type { AnalysisContext, MarketRepository } from "./types";

const packById = new Map(baseProducts.map((p) => [p.id, p]));
const ingredientById = new Map(ingredients.map((i) => [i.id, i]));

export const mockMarketRepository: MarketRepository = {
  source: "mock",

  async getAnalysisContext(): Promise<AnalysisContext> {
    const analysisMenus = menus
      .filter((m) => hasCompetitorData(m.id))
      .map((m) => {
        const pack = packById.get(m.baseProductId)!;
        return {
          id: m.id,
          slug: m.slug,
          name: m.name,
          type: m.type,
          basePackName: pack.name,
          cost: calculateVariantCost(m, pack, (id) => ingredientById.get(id)).total,
          cookMinutes: m.steps.reduce((s, x) => s + x.minutes, 0),
          verification: m.verification?.status ?? ("NONE" as const),
        };
      });
    return {
      store: sampleStore,
      areas: marketAreas,
      menus: analysisMenus,
      competitors: Object.fromEntries(
        marketAreas.map((a) => [a.id, Object.fromEntries(analysisMenus.map((m) => [m.id, competitorPricesFor(a.id, m.id)]))]),
      ),
    };
  },
};
