"use client";

/**
 * 저장한 메뉴 (현재: localStorage / 향후: store_menus 등 서버 API)
 * - savedMenus      : ADDON 등록 메뉴 북마크
 * - savedCompositions: ADDON PLUS 화면에서 사장님이 직접 구성한 메뉴
 * - recentViews     : 최근 확인한 완성 가이드 (최대 RECENT_LIMIT 개)
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MenuIngredient } from "@addon/domain";

export interface SavedMenu {
  slug: string;
  name: string;
  savedAt: string;
}

export interface SavedComposition {
  id: string;
  name: string;
  basePackId: string;
  basePackName: string;
  ingredients: MenuIngredient[];
  /** 저장 시점 1인분 원가 */
  costPerServing: number;
  /** 같은 구성의 등록 메뉴가 있으면 slug */
  matchedMenuSlug: string | null;
  savedAt: string;
}

export interface RecentView {
  slug: string;
  viewedAt: string;
}

export const RECENT_LIMIT = 10;

export type CompositionInput = Omit<SavedComposition, "id" | "savedAt">;

interface SavedState {
  savedMenus: SavedMenu[];
  savedCompositions: SavedComposition[];
  toggleMenu: (menu: { slug: string; name: string }) => void;
  recentViews: RecentView[];
  saveComposition: (c: CompositionInput) => SavedComposition;
  /** 기존 구성 덮어쓰기 (내 메뉴 → 이어서 수정). 없으면 아무것도 하지 않음 */
  updateComposition: (id: string, c: CompositionInput) => void;
  removeComposition: (id: string) => void;
  recordView: (slug: string) => void;
  clearRecent: () => void;
}

export const useSavedStore = create<SavedState>()(
  persist(
    (set) => ({
      savedMenus: [],
      savedCompositions: [],
      recentViews: [],
      toggleMenu: ({ slug, name }) =>
        set((s) =>
          s.savedMenus.some((m) => m.slug === slug)
            ? { savedMenus: s.savedMenus.filter((m) => m.slug !== slug) }
            : { savedMenus: [{ slug, name, savedAt: new Date().toISOString() }, ...s.savedMenus] },
        ),
      saveComposition: (c) => {
        const saved: SavedComposition = { ...c, id: crypto.randomUUID(), savedAt: new Date().toISOString() };
        set((s) => ({ savedCompositions: [saved, ...s.savedCompositions] }));
        return saved;
      },
      updateComposition: (id, c) =>
        set((s) => ({
          savedCompositions: s.savedCompositions.map((x) => (x.id === id ? { ...x, ...c, savedAt: new Date().toISOString() } : x)),
        })),
      removeComposition: (id) => set((s) => ({ savedCompositions: s.savedCompositions.filter((c) => c.id !== id) })),
      recordView: (slug) =>
        set((s) => ({
          recentViews: [{ slug, viewedAt: new Date().toISOString() }, ...s.recentViews.filter((r) => r.slug !== slug)].slice(0, RECENT_LIMIT),
        })),
      clearRecent: () => set({ recentViews: [] }),
    }),
    { name: "addon-saved", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
