"use client";

import { useState } from "react";
import type { AccountProfile, NotificationSettings } from "@/lib/api";
import { useAccount, useAccountStore } from "@/stores/account-store";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { Card, Switch } from "./mypage-ui";

const NOTIFICATIONS: { key: keyof NotificationSettings; label: string; description: string }[] = [
  { key: "orderUpdates", label: "주문 · 배송 알림", description: "주문 접수, 출고, 배송 완료" },
  { key: "priceChanges", label: "공급가 변동 알림", description: "저장한 메뉴의 재료 공급가가 바뀔 때" },
  { key: "newMenus", label: "새 메뉴 소식", description: "내 기본 팩으로 만들 수 있는 새 메뉴 등록" },
  { key: "marketing", label: "혜택 · 이벤트", description: "프로모션 안내 (선택)" },
];

export function SettingsPanel({ seed }: { seed: AccountProfile }) {
  const { profile, update } = useAccount(seed);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  const clearAll = () => {
    useCartStore.setState({ lines: [] });
    useSavedStore.setState({ savedMenus: [], savedCompositions: [], recentViews: [] });
    useAccountStore.getState().reset();
    setConfirming(false);
    setCleared(true);
  };

  return (
    <div className="space-y-4">
      <Card title="알림">
        <div className="-mt-2 divide-y divide-border/60">
          {NOTIFICATIONS.map((n) => (
            <Switch
              key={n.key}
              label={n.label}
              description={n.description}
              checked={profile.notifications[n.key]}
              onChange={(v) => update((p) => ({ ...p, notifications: { ...p.notifications, [n.key]: v } }))}
            />
          ))}
        </div>
        <p className="mt-2 text-[12px] text-muted-foreground">설정은 저장되지만, 실제 알림 발송은 알림 기능 연동 후 시작됩니다.</p>
      </Card>

      <Card title="이 기기의 데이터">
        <p className="-mt-2 text-[13px] leading-relaxed text-muted-foreground">
          장바구니, 저장한 메뉴, 직접 구성, 최근 확인 기록, 수정한 계정 정보가 이 브라우저에 저장되어 있습니다.
        </p>
        {confirming ? (
          <div role="alertdialog" aria-label="데이터 초기화 확인" className="mt-4 rounded-2xl bg-muted/80 p-4">
            <p className="text-[14px] font-medium text-foreground">모두 지우고 처음 상태로 되돌릴까요?</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">되돌릴 수 없습니다.</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setConfirming(false)} className="h-10 flex-1 rounded-xl text-[13px] ring-1 ring-border hover:bg-card">
                취소
              </button>
              <button type="button" onClick={clearAll} className="h-10 flex-1 rounded-xl bg-brown text-[13px] font-semibold text-primary-foreground">
                초기화
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setConfirming(true);
              setCleared(false);
            }}
            className="mt-4 h-11 rounded-xl px-4 text-[14px] font-medium text-brown ring-1 ring-brown/40 hover:bg-brown-soft"
          >
            이 기기 데이터 초기화
          </button>
        )}
        {cleared && (
          <p role="status" className="mt-3 text-[13px] font-medium text-forest">
            초기화했습니다.
          </p>
        )}
      </Card>

      <Card title="앱 정보">
        <dl className="-mt-2 divide-y divide-border/60 text-[14px]">
          <div className="flex justify-between py-3">
            <dt className="text-muted-foreground">버전</dt>
            <dd className="text-foreground">0.1.0 · 프론트엔드 미리보기</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="shrink-0 text-muted-foreground">데이터</dt>
            <dd className="text-right text-foreground">샘플 데이터 (실제 공급가·시장조사 아님)</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
