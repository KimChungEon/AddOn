"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

export function CartButton() {
  const hydrated = useStoresHydrated();
  const count = useCartStore((s) => s.lines.length);
  const shown = hydrated && count > 0;
  return (
    <Link
      href="/cart"
      aria-label={shown ? `장바구니, 상품 ${count}개` : "장바구니"}
      className="relative flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      <ShoppingBag className="size-[21px]" strokeWidth={1.8} />
      {shown && (
        <span className="tabular absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
