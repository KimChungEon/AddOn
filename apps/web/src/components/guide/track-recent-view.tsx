"use client";

import { useEffect } from "react";
import { useSavedStore } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

/** 완성 가이드를 열면 최근 확인한 메뉴에 기록 (복원 후에 기록해야 저장값을 덮어쓰지 않음) */
export function TrackRecentView({ slug }: { slug: string }) {
  const hydrated = useStoresHydrated();
  useEffect(() => {
    if (hydrated) useSavedStore.getState().recordView(slug);
  }, [hydrated, slug]);
  return null;
}
