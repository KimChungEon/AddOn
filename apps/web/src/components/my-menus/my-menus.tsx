"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Bookmark, ChefHat, CircleDashed, Clock, History, PackageCheck, PencilLine, ShoppingBag, Trash2, TrendingUp } from "lucide-react";
import { calculateMenuCost, type Ingredient } from "@addon/domain";
import type { BuilderData, MenuSummary } from "@/lib/api";
import { formatDateTime, formatQuantity, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore, type SavedComposition } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";
import { MenuIntroSheet } from "@/components/cart/menu-intro-sheet";
import { FoodImage } from "@/components/common/food-image";
import { MenuMetrics } from "@/components/menu/menu-metrics";
import { MenuTypeBadge } from "@/components/menu/menu-type-badge";
import { compositionText } from "@/components/menu/menu-card";

import { MY_MENUS_TABS, type MyMenusTab } from "./my-menus-tabs";

export type { MyMenusTab };

interface MyMenusProps {
  menus: MenuSummary[];
  builder: BuilderData;
  initialTab: MyMenusTab;
}

export function MyMenus({ menus, builder, initialTab }: MyMenusProps) {
  const hydrated = useStoresHydrated();
  const [tab, setTab] = useState<MyMenusTab>(initialTab);
  const savedMenus = useSavedStore((s) => s.savedMenus);
  const compositions = useSavedStore((s) => s.savedCompositions);
  const recentViews = useSavedStore((s) => s.recentViews);

  const menuBySlug = useMemo(() => new Map(menus.map((m) => [m.slug, m])), [menus]);
  const counts: Record<MyMenusTab, number | null> = {
    saved: savedMenus.length,
    custom: compositions.length,
    recent: recentViews.length,
    ordered: null,
  };

  const selectTab = (t: MyMenusTab) => {
    setTab(t);
    window.history.replaceState(null, "", t === "saved" ? "/my-menus" : `/my-menus?tab=${t}`);
  };

  return (
    <>
      <div role="tablist" aria-label="내 메뉴 분류" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {MY_MENUS_TABS.map((t) => {
          const on = t.value === tab;
          const count = counts[t.value];
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              id={`tab-${t.value}`}
              aria-selected={on}
              aria-controls={`panel-${t.value}`}
              onClick={() => selectTab(t.value)}
              className={cn(
                "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ring-1 transition-colors",
                on ? "bg-forest text-primary-foreground ring-forest" : "bg-card text-foreground/80 ring-border hover:ring-forest/40",
              )}
            >
              {t.label}
              {hydrated && count !== null && (
                <span className={cn("tabular text-[12px]", on ? "text-primary-foreground/75" : "text-muted-foreground")}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="mt-5">
        {!hydrated ? (
          <div aria-hidden className="h-72 animate-pulse rounded-3xl bg-muted" />
        ) : tab === "saved" ? (
          <SavedPanel slugs={savedMenus.map((m) => ({ slug: m.slug, at: m.savedAt }))} menuBySlug={menuBySlug} />
        ) : tab === "custom" ? (
          <CustomPanel compositions={compositions} builder={builder} />
        ) : tab === "recent" ? (
          <RecentPanel views={recentViews} menuBySlug={menuBySlug} />
        ) : (
          <OrderedPanel />
        )}
      </div>
    </>
  );
}

/* ── 저장한 메뉴 ─────────────────────────── */

function SavedPanel({ slugs, menuBySlug }: { slugs: { slug: string; at: string }[]; menuBySlug: Map<string, MenuSummary> }) {
  const toggle = useSavedStore((s) => s.toggleMenu);
  const items = slugs.flatMap((s) => {
    const menu = menuBySlug.get(s.slug);
    return menu ? [{ menu, at: s.at }] : [];
  });
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="저장한 메뉴가 없습니다"
        description="완성 가이드에서 ‘메뉴 저장’을 누르면 이곳에 모입니다."
        action={{ href: "/menus", label: "메뉴 탐색" }}
      />
    );
  }
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map(({ menu, at }) => (
        <li key={menu.slug} className="rounded-2xl bg-card shadow-soft ring-1 ring-border/60">
          <MenuSummaryLink menu={menu} note={`${formatDateTime(at)} 저장`} />
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2 border-t border-border/60 p-2">
            <Link
              href={`/analysis?menu=${menu.slug}`}
              className="flex h-10 items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-foreground hover:bg-muted"
            >
              <TrendingUp className="size-4 text-olive" aria-hidden />
              판매가 분석
            </Link>
            <Link
              href={`/menus/${menu.slug}`}
              className="flex h-10 items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-foreground hover:bg-muted"
            >
              <ShoppingBag className="size-4 text-olive" aria-hidden />
              도입 상품 담기
            </Link>
            <button
              type="button"
              onClick={() => toggle({ slug: menu.slug, name: menu.name })}
              aria-label={`${menu.name} 저장 해제`}
              className="flex h-10 items-center justify-center rounded-xl px-3 text-[13px] text-muted-foreground hover:bg-muted"
            >
              해제
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ── 직접 구성 ──────────────────────────── */

function CustomPanel({ compositions, builder }: { compositions: SavedComposition[]; builder: BuilderData }) {
  if (compositions.length === 0) {
    return (
      <EmptyState
        icon={ChefHat}
        title="직접 구성한 메뉴가 없습니다"
        description="메뉴 만들기에서 기본 팩에 재료를 더하고 ‘구성 저장’을 눌러 보세요."
        action={{ href: "/addon-plus", label: "메뉴 만들기" }}
      />
    );
  }
  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {compositions.map((c) => (
          <CompositionCard key={c.id} composition={c} builder={builder} />
        ))}
      </ul>
      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        직접 구성한 메뉴는 ADDON 검증을 거치지 않은 구성입니다. 조리법과 완성도는 매장에서 직접 확인해 주세요.
      </p>
    </>
  );
}

function CompositionCard({ composition: c, builder }: { composition: SavedComposition; builder: BuilderData }) {
  const remove = useSavedStore((s) => s.removeComposition);
  const [confirming, setConfirming] = useState(false);
  const ingredientById = useMemo(() => new Map(builder.ingredients.map((i) => [i.id, i])), [builder.ingredients]);
  const pack = builder.packs.find((p) => p.id === c.basePackId);
  const matched = c.matchedMenuSlug ? builder.variants.find((v) => v.slug === c.matchedMenuSlug) : undefined;

  // 현재 공급가로 다시 계산 (저장 당시 원가와 비교)
  let currentCost: number | null = null;
  if (pack) {
    try {
      currentCost = Math.round(calculateMenuCost(pack, 1 / pack.servingsPerPack, c.ingredients, (id) => ingredientById.get(id)).total);
    } catch {
      currentCost = null; // 단종 등으로 재료 정보를 찾을 수 없음
    }
  }
  const diff = currentCost === null ? 0 : currentCost - c.costPerServing;
  const findIngredient = (id: string): Ingredient | undefined => ingredientById.get(id);

  return (
    <li className="flex flex-col rounded-2xl bg-card p-4 shadow-soft ring-1 ring-border/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <MenuTypeBadge type="ADDON_PLUS" className="h-5 px-2 text-[10px]" />
            <span className="truncate text-[12px] text-muted-foreground">{formatDateTime(c.savedAt)} 저장</span>
          </div>
          <h3 className="mt-1.5 text-[16px] font-bold text-foreground">{c.name}</h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[11px] text-muted-foreground">1인분 예상 원가</p>
          <p className="tabular text-[17px] font-bold text-foreground">{currentCost === null ? "계산 불가" : formatWon(currentCost)}</p>
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="구성">
        <li className="rounded-full bg-olive-soft px-2.5 py-1 text-[12px] font-medium text-olive">{pack?.name ?? c.basePackName}</li>
        {c.ingredients.map((i) => (
          <li key={i.ingredientId} className="rounded-full px-2.5 py-1 text-[12px] text-foreground/80 ring-1 ring-border">
            + {findIngredient(i.ingredientId)?.name ?? "판매 종료 재료"} {formatQuantity(i.quantity, i.unit)}
          </li>
        ))}
      </ul>

      <div className="mt-3 space-y-1 text-[12px]">
        {currentCost !== null && diff !== 0 && (
          <p className={cn("tabular", diff > 0 ? "text-brown" : "text-forest")}>
            저장 당시 {formatWon(c.costPerServing)} → 현재 공급가 기준 {diff > 0 ? "+" : "−"}
            {formatWon(Math.abs(diff))}
          </p>
        )}
        {currentCost === null && <p className="text-brown">일부 재료 정보를 찾을 수 없어 원가를 계산할 수 없습니다.</p>}
        {matched ? (
          <p className="flex items-center gap-1 text-forest">
            <BadgeCheck className="size-3.5" aria-hidden />
            등록 메뉴 ‘{matched.name}’와 같은 구성 ·{" "}
            <Link href={`/menus/${matched.slug}`} className="font-medium underline underline-offset-2">
              완성 가이드
            </Link>
          </p>
        ) : (
          <p className="flex items-center gap-1 text-muted-foreground">
            <CircleDashed className="size-3.5" aria-hidden />새 구성 · 검증 전
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-[1fr_1fr_auto] gap-2">
        <Link
          href={`/addon-plus?composition=${c.id}`}
          className="flex h-11 items-center justify-center gap-1 rounded-xl text-[13px] font-medium ring-1 ring-border hover:bg-muted"
        >
          <PencilLine className="size-4" aria-hidden />
          이어서 수정
        </Link>
        {pack && currentCost !== null ? (
          <MenuIntroSheet
            menuName={c.name}
            pack={pack}
            basePackQuantity={1 / pack.servingsPerPack}
            ingredients={c.ingredients}
            ingredientInfo={builder.ingredients}
            suppliers={builder.suppliers}
            trigger={
              <button
                type="button"
                className="flex h-11 items-center justify-center gap-1 rounded-xl bg-forest text-[13px] font-semibold text-primary-foreground hover:bg-forest/90"
              >
                <ShoppingBag className="size-4" aria-hidden />
                장바구니 담기
              </button>
            }
          />
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label={`${c.name} 삭제`}
          className="flex size-11 items-center justify-center rounded-xl text-muted-foreground ring-1 ring-border hover:bg-muted"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
      {confirming && (
        <div role="alertdialog" aria-label="구성 삭제 확인" className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-muted/80 p-3">
          <p className="text-[13px] text-foreground">이 구성을 삭제할까요?</p>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setConfirming(false)} className="h-9 rounded-lg px-3 text-[13px] hover:bg-card">
              취소
            </button>
            <button
              type="button"
              onClick={() => remove(c.id)}
              className="h-9 rounded-lg bg-brown px-3 text-[13px] font-medium text-primary-foreground"
            >
              삭제
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/* ── 최근 확인 ──────────────────────────── */

function RecentPanel({ views, menuBySlug }: { views: { slug: string; viewedAt: string }[]; menuBySlug: Map<string, MenuSummary> }) {
  const clear = useSavedStore((s) => s.clearRecent);
  const items = views.flatMap((v) => {
    const menu = menuBySlug.get(v.slug);
    return menu ? [{ menu, at: v.viewedAt }] : [];
  });
  if (items.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="최근 확인한 메뉴가 없습니다"
        description="완성 가이드를 열어 본 메뉴가 최근 순서로 표시됩니다."
        action={{ href: "/menus", label: "메뉴 탐색" }}
      />
    );
  }
  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[12px] text-muted-foreground">최근 {items.length}개 · 이 기기에서 확인한 메뉴</p>
        <button type="button" onClick={clear} className="h-9 rounded-full px-3 text-[12px] text-muted-foreground hover:bg-muted">
          기록 지우기
        </button>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map(({ menu, at }) => (
          <li key={menu.slug} className="rounded-2xl bg-card shadow-soft ring-1 ring-border/60">
            <MenuSummaryLink menu={menu} note={`${formatDateTime(at)} 확인`} />
          </li>
        ))}
      </ul>
    </>
  );
}

/* ── 도입 메뉴 (주문 연동 전) ───────────────── */

function OrderedPanel() {
  const menuLineCount = useCartStore((s) => s.lines.filter((l) => l.section === "menu").length);
  return (
    <div className="rounded-3xl bg-card px-6 py-10 text-center shadow-soft ring-1 ring-border/60">
      <PackageCheck className="mx-auto size-10 text-muted-foreground/60" strokeWidth={1.4} aria-hidden />
      <p className="mt-3 text-[16px] font-semibold text-foreground">아직 도입한 메뉴가 없습니다</p>
      <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
        결제·주문 기능이 연결되면 주문한 메뉴와 마지막 주문일, <strong className="font-medium text-foreground">재주문</strong> 버튼이 이곳에
        표시됩니다.
      </p>
      {menuLineCount > 0 && (
        <Link
          href="/cart"
          className="mx-auto mt-6 flex h-11 max-w-xs items-center justify-center gap-1.5 rounded-xl bg-forest text-[14px] font-medium text-primary-foreground"
        >
          <ShoppingBag className="size-4" aria-hidden />
          장바구니의 메뉴 도입 상품 {menuLineCount}종 보기
        </Link>
      )}
    </div>
  );
}

/* ── 공용 ──────────────────────────────── */

function MenuSummaryLink({ menu, note }: { menu: MenuSummary; note: string }) {
  return (
    <Link href={`/menus/${menu.slug}`} className="flex gap-4 rounded-2xl p-3 transition-colors hover:bg-muted/40">
      <FoodImage name={menu.name} cookMethod={menu.cookMethod} src={menu.imageUrl} showLabel={false} className="size-[92px] shrink-0 rounded-xl" sizes="92px" />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-center gap-2">
          <MenuTypeBadge type={menu.type} className="h-5 px-2 text-[10px]" />
          <span className="flex min-w-0 items-center gap-1 truncate text-[11px] text-muted-foreground">
            <Clock className="size-3 shrink-0" aria-hidden />
            {note}
          </span>
        </div>
        <h3 className="mt-1.5 truncate text-[15px] font-bold text-foreground">{menu.name}</h3>
        <p className="truncate text-[12px] text-muted-foreground">{compositionText(menu)}</p>
        <MenuMetrics menu={menu} className="mt-auto pt-2" />
      </div>
    </Link>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: typeof Bookmark;
  title: string;
  description: string;
  action: { href: string; label: string };
}) {
  return (
    <div className="rounded-3xl bg-card px-6 py-10 text-center shadow-soft ring-1 ring-border/60">
      <Icon className="mx-auto size-10 text-muted-foreground/60" strokeWidth={1.4} aria-hidden />
      <p className="mt-3 text-[16px] font-semibold text-foreground">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">{description}</p>
      <Link
        href={action.href}
        className="mx-auto mt-6 flex h-11 max-w-[200px] items-center justify-center rounded-xl bg-forest text-[14px] font-medium text-primary-foreground"
      >
        {action.label}
      </Link>
    </div>
  );
}
