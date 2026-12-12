import { calculateVariantCost, type MenuVariant } from "@addon/domain";
import { baseProducts, ingredients, packAddonOptions, suppliers } from "@/mocks/catalog";
import { homeCuration, menus } from "@/mocks/menus";
import type { BasePackWithMenus, CatalogRepository, GroceryCategory, MenuDetailLine, MenuFilter, MenuSummary } from "./types";

const ingredientById = new Map(ingredients.map((i) => [i.id, i]));
const packById = new Map(baseProducts.map((p) => [p.id, p]));
const supplierById = new Map(suppliers.map((s) => [s.id, s]));
const menuById = new Map(menus.map((m) => [m.id, m]));

function toSummary(menu: MenuVariant): MenuSummary {
  const pack = packById.get(menu.baseProductId);
  if (!pack) throw new Error(`기본 팩 없음: ${menu.baseProductId}`);
  const cost = calculateVariantCost(menu, pack, (id) => ingredientById.get(id));
  return {
    id: menu.id,
    slug: menu.slug,
    name: menu.name,
    type: menu.type,
    tagline: menu.tagline,
    basePack: { id: pack.id, slug: pack.slug, name: pack.name },
    mainAddons: menu.ingredients
      .filter((i) => i.role === "MAIN_ADDON")
      .map((i) => ingredientById.get(i.ingredientId)?.name ?? i.ingredientId),
    addonCount: menu.ingredients.length,
    estimatedCost: Math.round(cost.total),
    cookMinutes: menu.steps.reduce((sum, s) => sum + s.minutes, 0),
    cookMethod: pack.cookMethod,
    verification: menu.verification?.status ?? "NONE",
    tags: menu.tags,
    imageUrl: menu.imageUrl,
  };
}

function matches(menu: MenuVariant, f: MenuFilter): boolean {
  if (f.type && menu.type !== f.type) return false;
  if (f.verifiedOnly && menu.verification?.status !== "VERIFIED") return false;
  if (f.basePackId && menu.baseProductId !== f.basePackId) return false;
  if (f.query) {
    const q = f.query.trim().toLowerCase();
    const pack = packById.get(menu.baseProductId);
    const haystack = [
      menu.name,
      menu.tagline,
      pack?.name ?? "",
      ...menu.tags,
      ...menu.ingredients.map((i) => ingredientById.get(i.ingredientId)?.name ?? ""),
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

function packWithMenus(packId: string): BasePackWithMenus | null {
  const pack = packById.get(packId);
  if (!pack) return null;
  return {
    pack,
    manufacturer: supplierById.get(pack.manufacturerId) ?? null,
    menus: menus.filter((m) => m.baseProductId === packId).map(toSummary),
  };
}

const pick = (ids: string[]) =>
  ids.map((id) => menuById.get(id)).filter((m): m is MenuVariant => Boolean(m)).map(toSummary);

export const mockCatalogRepository: CatalogRepository = {
  source: "mock",

  async getHomeFeed() {
    const all = menus.map(toSummary);
    return {
      popular: pick(homeCuration.popular),
      featured: packWithMenus(homeCuration.featuredBasePackId),
      plusMenus: all.filter((m) => m.type === "ADDON_PLUS"),
      easyPacks: all.filter((m) => m.type === "EASY_PACK"),
      recommended: homeCuration.recommended.flatMap(({ menuId, reason }) => {
        const m = menuById.get(menuId);
        return m ? [{ menu: toSummary(m), reason }] : [];
      }),
      counts: {
        menus: menus.length,
        basePacks: baseProducts.filter((p) => p.kind === "BASE_PACK").length,
        verified: menus.filter((m) => m.verification?.status === "VERIFIED").length,
      },
    };
  },

  async listMenus(filter = {}) {
    return menus.filter((m) => matches(m, filter)).map(toSummary);
  },

  async getMenuDetail(slug) {
    const menu = menus.find((m) => m.slug === slug);
    if (!menu) return null;
    const pack = packById.get(menu.baseProductId)!;
    const cost = calculateVariantCost(menu, pack, (id) => ingredientById.get(id));
    const lines: MenuDetailLine[] = cost.lines.map((l) => ({ ...l, ingredient: ingredientById.get(l.ingredientId)! }));
    return {
      menu,
      summary: toSummary(menu),
      pack,
      manufacturer: supplierById.get(pack.manufacturerId) ?? null,
      cost,
      lines,
      siblings: menus.filter((m) => m.baseProductId === pack.id && m.id !== menu.id).map(toSummary),
      suppliers,
    };
  },

  async listEasyPacks() {
    return menus
      .filter((m) => m.type === "EASY_PACK")
      .map((m) => ({ menu: toSummary(m), pack: packById.get(m.baseProductId)! }));
  },

  async listBasePacks() {
    return baseProducts;
  },

  async getBasePack(slug) {
    const pack = baseProducts.find((p) => p.slug === slug);
    return pack ? packWithMenus(pack.id) : null;
  },

  async getBuilderData() {
    const usedIds = new Set(packAddonOptions.map((o) => o.ingredientId));
    return {
      packs: baseProducts.filter((p) => p.kind === "BASE_PACK"),
      ingredients: ingredients.filter((i) => usedIds.has(i.id)),
      options: packAddonOptions,
      variants: menus
        .filter((m) => m.type === "ADDON_PLUS")
        .map((m) => ({
          id: m.id,
          slug: m.slug,
          name: m.name,
          baseProductId: m.baseProductId,
          ingredients: m.ingredients,
          verification: m.verification?.status ?? "NONE",
        })),
      suppliers,
    };
  },

  async listGroceries() {
    const categoryOf = (c: (typeof ingredients)[number]["category"]): GroceryCategory | null => {
      switch (c) {
        case "VEGETABLE":
          return "vegetable";
        case "SEASONING":
          return "seasoning";
        case "TOFU_EGG":
        case "GRAIN_NOODLE":
        case "OTHER":
          return "other";
        case "SUPPLY":
          return "supply";
        default:
          return null; // 육류·수산: 메뉴 도입 상품
      }
    };
    return ingredients.flatMap((ingredient) => {
      const category = categoryOf(ingredient.category);
      return category ? [{ ingredient, supplier: supplierById.get(ingredient.supplierId) ?? null, category }] : [];
    });
  },
};
