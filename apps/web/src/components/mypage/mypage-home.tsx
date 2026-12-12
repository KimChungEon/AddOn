"use client";

import Link from "next/link";
import { Bell, Building2, ChevronRight, CreditCard, MapPin, ReceiptText, ShieldAlert, Store, type LucideIcon } from "lucide-react";
import { formatBusinessNumber } from "@addon/domain";
import type { AccountProfile } from "@/lib/api";
import { paymentLabel } from "@/lib/payment";
import { useAccount } from "@/stores/account-store";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
  value: string;
}

export function MyPageHome({ seed }: { seed: AccountProfile }) {
  const hydrated = useStoresHydrated();
  const { profile } = useAccount(seed);
  const savedCount = useSavedStore((s) => s.savedMenus.length);
  const customCount = useSavedStore((s) => s.savedCompositions.length);
  const cartCount = useCartStore((s) => s.lines.length);
  const { business, store } = profile;
  const defaultAddress = profile.addresses.find((a) => a.id === profile.defaultAddressId);
  const notificationsOn = Object.values(profile.notifications).filter(Boolean).length;

  const groups: { title: string; items: Item[] }[] = [
    {
      title: "사업자 · 매장",
      items: [
        { href: "/mypage/business", label: "사업자 정보", icon: Building2, value: business.verification === "VERIFIED" ? "인증 완료" : "인증 전" },
        { href: "/mypage/store", label: "매장 정보", icon: Store, value: store.name },
      ],
    },
    {
      title: "주문 · 배송 · 결제",
      items: [
        { href: "/mypage/orders", label: "주문 내역", icon: ReceiptText, value: "주문 연동 전" },
        {
          href: "/mypage/addresses",
          label: "배송지 관리",
          icon: MapPin,
          value: defaultAddress ? `${defaultAddress.label} 외 ${profile.addresses.length - 1}곳`.replace(" 외 0곳", "") : "없음",
        },
        { href: "/mypage/payments", label: "결제 수단", icon: CreditCard, value: paymentLabel(profile.paymentPreference) },
      ],
    },
    {
      title: "설정",
      items: [{ href: "/mypage/settings", label: "알림 · 데이터", icon: Bell, value: `알림 ${notificationsOn}개 켜짐` }],
    },
  ];

  if (!hydrated) return <div aria-hidden className="h-[560px] animate-pulse rounded-3xl bg-muted" />;

  return (
    <div className="lg:grid lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="space-y-4 lg:sticky lg:top-24">
        {/* 매장 카드 */}
        <section className="rounded-3xl bg-forest p-5 text-primary-foreground shadow-lift">
          <p className="text-[12px] font-medium tracking-wide text-primary-foreground/70">{store.category}</p>
          <h2 className="mt-1 text-[22px] font-bold">{store.name}</h2>
          <p className="mt-1 text-[13px] text-primary-foreground/80">
            대표 {business.ownerName} · 사업자 {formatBusinessNumber(business.businessNumber)}
          </p>
          <Link
            href="/mypage/business"
            className="mt-4 inline-flex h-8 items-center gap-1 rounded-full bg-primary-foreground/12 px-3 text-[12px] font-medium ring-1 ring-primary-foreground/25"
          >
            <ShieldAlert className="size-3.5" aria-hidden />
            사업자 인증 전
            <ChevronRight className="size-3.5" aria-hidden />
          </Link>
        </section>

        {/* 바로가기 숫자 */}
        <nav aria-label="내 활동" className="grid grid-cols-3 divide-x divide-border/60 rounded-3xl bg-card py-4 shadow-soft ring-1 ring-border/60">
          {[
            { href: "/my-menus", label: "저장 메뉴", count: savedCount },
            { href: "/my-menus?tab=custom", label: "직접 구성", count: customCount },
            { href: "/cart", label: "장바구니", count: cartCount },
          ].map((s) => (
            <Link key={s.label} href={s.href} className="flex flex-col items-center gap-0.5 py-1">
              <span className="tabular text-[20px] font-bold text-foreground">{s.count}</span>
              <span className="text-[12px] text-muted-foreground">{s.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-4 space-y-4 lg:mt-0">
        {groups.map((g) => (
          <section key={g.title} aria-labelledby={`g-${g.title}`} className="rounded-3xl bg-card px-2 py-2 shadow-soft ring-1 ring-border/60">
            <h2 id={`g-${g.title}`} className="px-3 pb-1 pt-3 text-[12px] font-semibold text-muted-foreground">
              {g.title}
            </h2>
            <ul>
              {g.items.map(({ href, label, icon: Icon, value }) => (
                <li key={href}>
                  <Link href={href} className="flex h-14 items-center gap-3 rounded-2xl px-3 hover:bg-muted/60">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-beige/70 text-brown">
                      <Icon className="size-[18px]" strokeWidth={1.8} aria-hidden />
                    </span>
                    <span className="flex-1 text-[15px] font-medium text-foreground">{label}</span>
                    <span className="max-w-[45%] truncate text-[13px] text-muted-foreground">{value}</span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground/70" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="px-1 text-[12px] leading-relaxed text-muted-foreground">
          로그인 연동 전입니다. 계정 정보는 샘플이며, 수정한 내용은 이 기기의 브라우저에만 저장됩니다.
        </p>
      </div>
    </div>
  );
}
