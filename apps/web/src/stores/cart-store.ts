"use client";

/**
 * 장바구니 상태 (현재: 브라우저 localStorage / 향후: 서버 장바구니 API)
 *
 * - section "menu"   : 메뉴 도입 상품 (기본 팩 + 육류·수산 주요 재료)
 * - section "grocery": 식자재 구매 (채소·양념·기타 식자재·부자재) — 메뉴 도입과 별도
 * - unitPrice 는 담은 시점의 가격 스냅샷. 이후 가격이 바뀌어도 담긴 가격은 유지된다.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartSection = "menu" | "grocery";

export interface CartLine {
  key: string;
  section: CartSection;
  productType: "PACK" | "INGREDIENT";
  productId: string;
  name: string;
  spec: string;
  supplierId: string;
  supplierName: string;
  /** 담은 시점 가격 (원) */
  unitPrice: number;
  quantity: number;
  /** 이 상품을 담게 한 메뉴들 (메뉴 도입 상품) */
  menuNames: string[];
  addedAt: string;
}

export type CartLineInput = Omit<CartLine, "key" | "addedAt">;

export const MAX_QUANTITY = 999;

export const lineKey = (l: Pick<CartLine, "section" | "productType" | "productId">) =>
  `${l.section}:${l.productType}:${l.productId}`;

interface CartState {
  lines: CartLine[];
  add: (inputs: CartLineInput[]) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clearSection: (section: CartSection) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (inputs) =>
        set((state) => {
          const lines = [...state.lines];
          for (const input of inputs) {
            if (input.quantity <= 0) continue;
            const key = lineKey(input);
            const i = lines.findIndex((l) => l.key === key);
            if (i >= 0) {
              const prev = lines[i];
              lines[i] = {
                ...prev,
                quantity: Math.min(MAX_QUANTITY, prev.quantity + input.quantity),
                menuNames: [...new Set([...prev.menuNames, ...input.menuNames])],
                // 이미 담긴 상품은 처음 담은 가격을 유지
              };
            } else {
              lines.push({ ...input, key, quantity: Math.min(MAX_QUANTITY, input.quantity), addedAt: new Date().toISOString() });
            }
          }
          return { lines };
        }),
      setQuantity: (key, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX_QUANTITY, Math.max(1, quantity)) } : l)),
        })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clearSection: (section) => set((state) => ({ lines: state.lines.filter((l) => l.section !== section) })),
    }),
    {
      name: "addon-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // SSR 하이드레이션 불일치를 막기 위해 StoreHydrator 에서 수동으로 복원
      skipHydration: true,
    },
  ),
);
