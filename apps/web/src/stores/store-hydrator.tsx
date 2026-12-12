"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAccountStore } from "./account-store";
import { useCartStore } from "./cart-store";
import { useSavedStore } from "./saved-store";

/** 레이아웃에 한 번 렌더 — localStorage 에서 장바구니·저장 메뉴 복원 */
export function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useSavedStore.persist.rehydrate();
    void useAccountStore.persist.rehydrate();
  }, []);
  return null;
}

const subscribe = (cb: () => void) => {
  const a = useCartStore.persist.onFinishHydration(cb);
  const b = useSavedStore.persist.onFinishHydration(cb);
  const c = useAccountStore.persist.onFinishHydration(cb);
  return () => {
    a();
    b();
    c();
  };
};

/** 복원 완료 여부. 서버 렌더·첫 렌더에서는 false → 저장값 의존 UI 는 이후에 표시 */
export function useStoresHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => useCartStore.persist.hasHydrated() && useSavedStore.persist.hasHydrated() && useAccountStore.persist.hasHydrated(),
    () => false,
  );
}
