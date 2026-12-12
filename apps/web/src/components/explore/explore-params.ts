import type { MenuFilter } from "@/lib/api";

/** 메뉴 탐색 카테고리: 전체 / EASY PACK / ADDON PLUS / 검증 메뉴 */
export type ExploreCategory = "all" | "easy" | "plus" | "verified";

export const CATEGORIES: { value: ExploreCategory; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "easy", label: "EASY PACK" },
  { value: "plus", label: "ADDON PLUS" },
  { value: "verified", label: "검증 메뉴" },
];

export interface ExploreState {
  cat: ExploreCategory;
  /** 기본 팩 slug (ADDON PLUS 기본 팩별 보기) */
  pack?: string;
  q?: string;
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function parseExploreParams(raw: RawParams): ExploreState {
  const cat = first(raw.cat);
  return {
    cat: CATEGORIES.some((c) => c.value === cat) ? (cat as ExploreCategory) : "all",
    pack: first(raw.pack),
    q: first(raw.q),
  };
}

/** 기본 팩 필터는 전체 / ADDON PLUS 에서만 의미가 있다 */
export function packFilterAvailable(cat: ExploreCategory): boolean {
  return cat === "all" || cat === "plus";
}

export function exploreHref(state: Partial<ExploreState>): string {
  const params = new URLSearchParams();
  if (state.cat && state.cat !== "all") params.set("cat", state.cat);
  if (state.pack && packFilterAvailable(state.cat ?? "all")) params.set("pack", state.pack);
  if (state.q) params.set("q", state.q);
  const qs = params.toString();
  return qs ? `/menus?${qs}` : "/menus";
}

export function toMenuFilter(state: ExploreState, basePackId?: string): MenuFilter {
  return {
    type: state.cat === "easy" ? "EASY_PACK" : state.cat === "plus" ? "ADDON_PLUS" : undefined,
    verifiedOnly: state.cat === "verified",
    query: state.q,
    basePackId,
  };
}
