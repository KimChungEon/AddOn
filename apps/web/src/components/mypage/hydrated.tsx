"use client";

import { useStoresHydrated } from "@/stores/store-hydrator";

/** 저장값 복원 후에만 내용 렌더 (폼 초기값이 복원 전 기본값으로 굳지 않게) */
export function Hydrated({ children, height = "h-80" }: { children: React.ReactNode; height?: string }) {
  const hydrated = useStoresHydrated();
  return hydrated ? <>{children}</> : <div aria-hidden className={`${height} animate-pulse rounded-3xl bg-muted`} />;
}
