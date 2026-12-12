"use client";

/**
 * 계정 정보 수정분 (현재: localStorage / 향후: 계정 API)
 * profile 이 null 이면 서버가 준 기본값(seed)을 그대로 쓴다. 수정하면 전체 프로필을 저장한다.
 */
import { useCallback } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AccountProfile } from "@/lib/api";

interface AccountState {
  profile: AccountProfile | null;
  setProfile: (profile: AccountProfile) => void;
  reset: () => void;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      reset: () => set({ profile: null }),
    }),
    { name: "addon-account", version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

/** 현재 계정 프로필과 수정 함수 */
export function useAccount(seed: AccountProfile) {
  const stored = useAccountStore((s) => s.profile);
  const profile = stored ?? seed;
  const update = useCallback(
    (fn: (p: AccountProfile) => AccountProfile) => {
      const current = useAccountStore.getState().profile ?? seed;
      useAccountStore.getState().setProfile(fn(current));
    },
    [seed],
  );
  return { profile, update };
}
