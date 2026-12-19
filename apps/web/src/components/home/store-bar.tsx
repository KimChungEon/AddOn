"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDown } from "lucide-react";
import type { AccountProfile } from "@/lib/api";
import { useAccount } from "@/stores/account-store";

/**
 * 사장님 · 내 매장 줄. 매장 선택은 AI 가격 분석의 기준 매장.
 * 현재 매장은 1곳뿐이라 전환 기능은 없고, "매장 정보 관리"로 매장 정보 화면에 이동한다.
 */
export function StoreBar({ seed }: { seed: AccountProfile }) {
  const { profile } = useAccount(seed);
  const router = useRouter();
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="flex min-w-0 items-center gap-2">
        <span className="shrink-0 rounded-[10px] bg-app-tile px-2.5 py-1.5 text-[13px] font-semibold text-app-sub">사장님</span>
        <span className="truncate text-[17px] font-bold text-app-ink">{profile.business.ownerName}님</span>
      </p>
      <label className="flex shrink-0 items-center gap-2">
        <span className="text-[14px] font-bold text-app-ink">매장</span>
        <span className="relative">
          <select
            value="current"
            onChange={(e) => {
              if (e.target.value === "manage") router.push("/mypage/store");
            }}
            aria-label="AI 가격 분석 기준 매장"
            className="h-10 max-w-[9.5rem] appearance-none truncate rounded-app-inner border border-app-line bg-app-card pl-3 pr-9 text-[14px] font-medium text-app-ink outline-none focus-visible:border-app-deep focus-visible:ring-2 focus-visible:ring-app-deep/20"
          >
            <option value="current">{profile.store.name}</option>
            <option value="manage">매장 정보 관리</option>
          </select>
          <ChevronsUpDown aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-app-sub" />
        </span>
      </label>
    </div>
  );
}
