import { act } from "@testing-library/react";
import { useAccountStore } from "@/stores/account-store";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";

/** 모든 저장 상태를 비우고 복원 완료 상태로 만든다 (각 테스트 시작 시) */
export async function resetStores() {
  localStorage.clear();
  useCartStore.setState({ lines: [] });
  useSavedStore.setState({ savedMenus: [], savedCompositions: [], recentViews: [] });
  useAccountStore.setState({ profile: null });
  await act(async () => {
    await useCartStore.persist.rehydrate();
    await useSavedStore.persist.rehydrate();
    await useAccountStore.persist.rehydrate();
  });
}
