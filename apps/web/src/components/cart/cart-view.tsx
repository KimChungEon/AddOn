"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, CreditCard, Info, MapPin, Minus, Plus, Receipt, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import type { AccountProfile, PaymentPreference } from "@/lib/api";
import { PAYMENT_METHODS } from "@/lib/payment";
import { useAccount } from "@/stores/account-store";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, summarizeCart } from "@/lib/cart";
import { formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MAX_QUANTITY, useCartStore, type CartLine, type CartSection } from "@/stores/cart-store";
import { useStoresHydrated } from "@/stores/store-hydrator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

const PAYMENT_ICON = { card: CreditCard, transfer: Building2, invoice: Receipt } as const;

export function CartView({ account: seed }: { account: AccountProfile }) {
  const hydrated = useStoresHydrated();
  const lines = useCartStore((s) => s.lines);
  const { profile } = useAccount(seed);
  // 이번 주문에서만 바꾼 값 (없으면 마이페이지 기본값)
  const [paymentChoice, setPayment] = useState<PaymentPreference | null>(null);
  const [addressChoice, setAddressId] = useState<string | null>(null);
  const payment = paymentChoice ?? profile.paymentPreference;
  const address =
    profile.addresses.find((a) => a.id === (addressChoice ?? profile.defaultAddressId)) ?? profile.addresses[0] ?? null;
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (!hydrated) return <div aria-hidden className="h-96 animate-pulse rounded-3xl bg-muted" />;

  if (lines.length === 0) {
    return (
      <div className="rounded-3xl bg-card px-6 py-14 text-center shadow-soft ring-1 ring-border/60">
        <ShoppingBag className="mx-auto size-10 text-muted-foreground/60" strokeWidth={1.4} aria-hidden />
        <p className="mt-3 text-[16px] font-semibold text-foreground">장바구니가 비어 있습니다</p>
        <p className="mt-1 text-[13px] text-muted-foreground">완성 메뉴에서 도입 상품을 담거나, 필요한 식자재를 담아 보세요.</p>
        <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-2.5">
          <Link href="/menus" className="flex h-11 items-center justify-center rounded-xl text-[14px] font-medium ring-1 ring-border hover:bg-muted">
            메뉴 탐색
          </Link>
          <Link href="/ingredients" className="flex h-11 items-center justify-center rounded-xl bg-forest text-[14px] font-medium text-primary-foreground">
            식자재 구매
          </Link>
        </div>
      </div>
    );
  }

  const summary = summarizeCart(lines);
  const menuLines = lines.filter((l) => l.section === "menu");
  const groceryLines = lines.filter((l) => l.section === "grocery");

  return (
    <>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-8">
        <div className="space-y-4">
          <CartSectionCard
            section="menu"
            title="메뉴 도입 상품"
            description="기본 팩과 육류·수산 주요 재료"
            lines={menuLines}
            emptyText="담긴 메뉴 도입 상품이 없습니다."
            emptyLink={{ href: "/menus", label: "메뉴 둘러보기" }}
            footnote={
              menuLines.length > 0 && (
                <p className="flex items-start gap-1.5 text-[12px] leading-relaxed text-muted-foreground">
                  <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>
                    채소·두부·양념 등은 메뉴 도입 상품에 포함되지 않습니다.{" "}
                    <Link href="/ingredients" className="font-medium text-foreground underline underline-offset-2">
                      식자재 구매
                    </Link>
                    에서 따로 담아 주세요.
                  </span>
                </p>
              )
            }
          />
          <CartSectionCard
            section="grocery"
            title="식자재"
            description="채소 · 양념 · 기타 식자재 · 부자재"
            lines={groceryLines}
            emptyText="담긴 식자재가 없습니다."
            emptyLink={{ href: "/ingredients", label: "식자재 담으러 가기" }}
          />
        </div>

        <div className="mt-4 space-y-4 lg:sticky lg:top-24 lg:mt-0">
          {/* 협력업체별 배송 */}
          <section className="rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60">
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-foreground">
              <Truck className="size-5 text-forest" strokeWidth={1.8} aria-hidden />
              배송 <span className="text-[13px] font-medium text-muted-foreground">협력업체 {summary.groups.length}곳</span>
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              결제는 ADDON에서 한 번에, 배송은 협력업체별로 따로 도착합니다.
            </p>
            <ul className="mt-3 divide-y divide-border/60">
              {summary.groups.map((g) => (
                <li key={g.supplierId} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <span className="min-w-0">
                    <span className="block font-medium text-foreground">{g.supplierName}</span>
                    <span className="tabular block text-[12px] text-muted-foreground">
                      상품 {g.lines.length}종 · {formatWon(g.subtotal)}
                    </span>
                  </span>
                  <span className={cn("tabular shrink-0 font-medium", g.shippingFee === 0 ? "text-forest" : "text-foreground")}>
                    {g.shippingFee === 0 ? "무료 배송" : formatWon(g.shippingFee)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] text-muted-foreground">
              샘플 정책: 업체별 {formatWon(SHIPPING_FEE)}, {formatWon(FREE_SHIPPING_THRESHOLD)} 이상 무료
            </p>
          </section>

          {/* 배송지 */}
          <section className="rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-foreground">
                <MapPin className="size-5 text-forest" strokeWidth={1.8} aria-hidden />
                배송지
              </h2>
              <Link href="/mypage/addresses" className="-mr-2 flex h-9 items-center rounded-full px-3 text-[12px] text-muted-foreground hover:bg-muted">
                배송지 관리
              </Link>
            </div>
            {address ? (
              <>
                {profile.addresses.length > 1 && (
                  <div role="radiogroup" aria-label="이번 주문 배송지" className="mt-3 flex gap-2">
                    {profile.addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={a.id === address.id}
                        onClick={() => setAddressId(a.id)}
                        className={cn(
                          "h-9 rounded-full px-3.5 text-[13px] font-medium ring-1 transition-colors",
                          a.id === address.id ? "bg-forest-soft text-forest ring-forest/40" : "bg-card text-foreground/80 ring-border",
                        )}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-[14px] font-medium text-foreground">
                  {address.recipient} · {address.phone}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  {address.address} {address.detail}
                </p>
                {address.note && <p className="mt-1 text-[12px] text-muted-foreground">요청사항: {address.note}</p>}
              </>
            ) : (
              <p className="mt-2 text-[13px] text-muted-foreground">
                등록된 배송지가 없습니다.{" "}
                <Link href="/mypage/addresses" className="font-medium text-foreground underline underline-offset-2">
                  배송지 추가
                </Link>
              </p>
            )}
          </section>

          {/* 결제 수단 */}
          <section className="rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60">
            <h2 className="text-[16px] font-bold text-foreground">결제 수단</h2>
            <div role="radiogroup" aria-label="결제 수단" className="mt-3 grid gap-2">
              {PAYMENT_METHODS.map(({ value, label, desc }) => {
                const Icon = PAYMENT_ICON[value];
                return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={payment === value}
                  onClick={() => setPayment(value)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1 transition-colors",
                    payment === value ? "bg-forest-soft/60 ring-2 ring-forest" : "bg-card ring-border hover:ring-forest/40",
                  )}
                >
                  <Icon className={cn("size-5", payment === value ? "text-forest" : "text-muted-foreground")} strokeWidth={1.8} aria-hidden />
                  <span>
                    <span className="block text-[14px] font-semibold text-foreground">{label}</span>
                    <span className="block text-[12px] text-muted-foreground">{desc}</span>
                  </span>
                </button>
                );
              })}
            </div>
          </section>

          {/* 결제 금액 */}
          <section className="rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60">
            <h2 className="text-[16px] font-bold text-foreground">결제 금액</h2>
            <dl className="mt-3 space-y-2 text-[14px]">
              <Row label="메뉴 도입 상품" value={formatWon(summary.menuSubtotal)} />
              <Row label="식자재" value={formatWon(summary.grocerySubtotal)} />
              <Row label="배송비" value={summary.shippingTotal === 0 ? "무료" : formatWon(summary.shippingTotal)} />
              <div className="flex items-baseline justify-between border-t border-border/70 pt-3">
                <dt className="font-semibold text-foreground">총 결제 예정 금액</dt>
                <dd className="tabular text-[22px] font-bold text-foreground">{formatWon(summary.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              담은 시점의 샘플 공급가 기준입니다. 실제 결제 연동 전이라 주문은 생성되지 않습니다.
            </p>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="mt-4 hidden h-12 w-full rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90 lg:block"
            >
              {formatWon(summary.total)} 결제하기
            </button>
          </section>
        </div>
      </div>

      {/* 모바일 하단 결제 바 */}
      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[35] border-t border-border/80 bg-card backdrop-blur-md md:bottom-0 lg:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 md:px-8">
          <p className="text-[12px] text-muted-foreground">
            총 {summary.itemCount}종
            <span className="tabular block text-[18px] font-bold leading-tight text-foreground">{formatWon(summary.total)}</span>
          </p>
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="h-11 shrink-0 rounded-xl bg-forest px-6 text-[14px] font-semibold text-primary-foreground"
          >
            결제하기
          </button>
        </div>
      </div>

      <CheckoutNotice open={checkoutOpen} onOpenChange={setCheckoutOpen} supplierCount={summary.groups.length} />
    </>
  );
}

/* ── 구역 카드 ───────────────────────────── */

function CartSectionCard({
  section,
  title,
  description,
  lines,
  emptyText,
  emptyLink,
  footnote,
}: {
  section: CartSection;
  title: string;
  description: string;
  lines: CartLine[];
  emptyText: string;
  emptyLink: { href: string; label: string };
  footnote?: React.ReactNode;
}) {
  const clearSection = useCartStore((s) => s.clearSection);
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  return (
    <section aria-labelledby={`cart-${section}`} className="rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60 md:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`cart-${section}`} className="text-[17px] font-bold text-foreground">
            {title} <span className="tabular text-[14px] font-medium text-olive">{lines.length}</span>
          </h2>
          <p className="text-[12px] text-muted-foreground">{description}</p>
        </div>
        {lines.length > 0 && (
          <button
            type="button"
            onClick={() => clearSection(section)}
            className="-mr-2 h-9 rounded-full px-3 text-[12px] text-muted-foreground hover:bg-muted"
          >
            전체 삭제
          </button>
        )}
      </header>

      {lines.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-muted/60 p-4 text-center text-[13px] text-muted-foreground">
          {emptyText}{" "}
          <Link href={emptyLink.href} className="font-medium text-foreground underline underline-offset-2">
            {emptyLink.label}
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-3 divide-y divide-border/60">
            {lines.map((l) => (
              <CartLineRow key={l.key} line={l} />
            ))}
          </ul>
          <div className="mt-1 flex justify-between border-t border-border/70 pt-3 text-[14px]">
            <span className="text-muted-foreground">소계</span>
            <span className="tabular font-bold text-foreground">{formatWon(subtotal)}</span>
          </div>
          {footnote && <div className="mt-3">{footnote}</div>}
        </>
      )}
    </section>
  );
}

function CartLineRow({ line }: { line: CartLine }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const step = "flex size-9 items-center justify-center rounded-full hover:bg-muted disabled:text-muted-foreground/40";
  return (
    <li className="py-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-foreground">{line.name}</p>
          <p className="truncate text-[12px] text-muted-foreground">
            {line.spec} · {line.supplierName}
          </p>
          {line.menuNames.length > 0 && (
            <p className="mt-1 flex flex-wrap gap-1">
              {line.menuNames.map((n) => (
                <span key={n} className="rounded-full bg-olive-soft px-2 py-0.5 text-[11px] font-medium text-olive">
                  {n}용
                </span>
              ))}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => remove(line.key)}
          aria-label={`${line.name} 삭제`}
          className="-mr-2 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <div role="group" aria-label={`${line.name} 수량`} className="inline-flex items-center rounded-full ring-1 ring-border">
          <button type="button" className={step} disabled={line.quantity <= 1} onClick={() => setQuantity(line.key, line.quantity - 1)} aria-label={`${line.name} 줄이기`}>
            <Minus className="size-4" aria-hidden />
          </button>
          <output className="tabular min-w-8 text-center text-[14px] font-semibold">{line.quantity}</output>
          <button type="button" className={step} disabled={line.quantity >= MAX_QUANTITY} onClick={() => setQuantity(line.key, line.quantity + 1)} aria-label={`${line.name} 늘리기`}>
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <p className="text-right">
          <span className="tabular block text-[15px] font-bold text-foreground">{formatWon(line.unitPrice * line.quantity)}</span>
          <span className="tabular block text-[11px] text-muted-foreground">개당 {formatWon(line.unitPrice)} (담은 시점)</span>
        </p>
      </div>
    </li>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular font-medium text-foreground">{value}</dd>
    </div>
  );
}

/** 결제 연동 전 안내 — 주문이 생성된 것처럼 보이지 않게 한다 */
function CheckoutNotice({ open, onOpenChange, supplierCount }: { open: boolean; onOpenChange: (o: boolean) => void; supplierCount: number }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" showCloseButton={false} className="mx-auto w-full max-w-lg gap-0 rounded-t-3xl bg-background p-0 pb-safe">
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <SheetTitle className="text-[18px] font-bold text-foreground">결제 연동 준비 중입니다</SheetTitle>
          <SheetClose className="-mr-2 -mt-1 flex size-11 items-center justify-center rounded-full hover:bg-muted" aria-label="닫기">
            <X className="size-5" aria-hidden />
          </SheetClose>
        </div>
        <div className="px-5 pb-6 pt-2">
          <SheetDescription className="text-[14px] leading-relaxed text-muted-foreground">
            현재는 화면만 구현된 단계로, <strong className="font-semibold text-foreground">실제 결제와 주문은 진행되지 않습니다.</strong>{" "}
            장바구니는 그대로 유지됩니다.
          </SheetDescription>
          <ol className="mt-4 space-y-2 rounded-2xl bg-muted/70 p-4 text-[13px] text-foreground/80">
            <li>1. ADDON 통합 결제 (PG 연동 예정)</li>
            <li>2. 협력업체 {supplierCount}곳으로 주문 자동 분배</li>
            <li>3. 업체별 배송 · 배송 현황은 주문 내역에서 확인</li>
          </ol>
          <SheetClose className="mt-5 h-12 w-full rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground">확인</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
