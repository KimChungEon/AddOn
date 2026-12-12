"use client";

import Link from "next/link";
import { ReceiptText, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

export function OrdersEmpty() {
  const hydrated = useStoresHydrated();
  const count = useCartStore((s) => s.lines.length);
  return (
    <div className="rounded-3xl bg-card px-6 py-10 text-center shadow-soft ring-1 ring-border/60">
      <ReceiptText className="mx-auto size-10 text-muted-foreground/60" strokeWidth={1.4} aria-hidden />
      <p className="mt-3 text-[16px] font-semibold text-foreground">주문 내역이 없습니다</p>
      <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
        결제·주문 기능이 아직 연결되지 않았습니다. 연결 후에는 주문마다 협력업체별 배송 상태, 주문 당시 가격, 세금계산서와 재주문 버튼이 표시됩니다.
      </p>
      {hydrated && count > 0 && (
        <Link
          href="/cart"
          className="mx-auto mt-6 flex h-11 max-w-[240px] items-center justify-center gap-1.5 rounded-xl bg-forest text-[14px] font-medium text-primary-foreground"
        >
          <ShoppingBag className="size-4" aria-hidden />
          장바구니 상품 {count}종 보기
        </Link>
      )}
    </div>
  );
}
