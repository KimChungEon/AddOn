"use client";

import { Building2, CreditCard, Info, Receipt } from "lucide-react";
import type { AccountProfile, PaymentPreference } from "@/lib/api";
import { PAYMENT_METHODS } from "@/lib/payment";
import { cn } from "@/lib/utils";
import { useAccount } from "@/stores/account-store";
import { Card } from "./mypage-ui";

const ICON = { card: CreditCard, transfer: Building2, invoice: Receipt } as const;

export function PaymentSettings({ seed }: { seed: AccountProfile }) {
  const { profile, update } = useAccount(seed);
  const select = (v: PaymentPreference) => update((p) => ({ ...p, paymentPreference: v }));

  return (
    <div className="space-y-4">
      <Card title="기본 결제 수단">
        <p className="-mt-2 mb-4 text-[13px] text-muted-foreground">장바구니에서 처음 선택되어 있는 결제 수단입니다. 주문할 때 바꿀 수 있습니다.</p>
        <div role="radiogroup" aria-label="기본 결제 수단" className="grid gap-2">
          {PAYMENT_METHODS.map(({ value, label, desc }) => {
            const Icon = ICON[value];
            const on = profile.paymentPreference === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => select(value)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl p-4 text-left ring-1 transition-colors",
                  on ? "bg-forest-soft/60 ring-2 ring-forest" : "bg-card ring-border hover:ring-forest/40",
                )}
              >
                <Icon className={cn("size-5", on ? "text-forest" : "text-muted-foreground")} strokeWidth={1.8} aria-hidden />
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold text-foreground">{label}</span>
                  <span className="block text-[12px] text-muted-foreground">{desc}</span>
                </span>
                {on && <span className="text-[12px] font-semibold text-forest">기본</span>}
              </button>
            );
          })}
        </div>
        {profile.paymentPreference === "invoice" && (
          <p className="mt-3 rounded-xl bg-brown-soft p-3 text-[12px] leading-relaxed text-brown">
            세금계산서 후불은 사업자 인증과 심사를 거친 뒤 이용할 수 있습니다. 현재는 사업자 인증 전입니다.
          </p>
        )}
      </Card>

      <section className="flex gap-3 rounded-3xl bg-muted/70 p-5">
        <Info className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
        <div className="text-[13px] leading-relaxed text-muted-foreground">
          <p className="font-semibold text-foreground">카드 등록 · 간편 결제는 결제 대행사(PG) 연동 후 제공됩니다.</p>
          <p className="mt-1">이 화면에서는 카드 번호나 계좌 정보를 입력받지 않습니다.</p>
        </div>
      </section>
    </div>
  );
}
