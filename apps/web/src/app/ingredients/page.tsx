import { Suspense } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { catalogApi, type GroceryCategory } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SampleNotice } from "@/components/common/sample-notice";
import { GROCERY_CATEGORIES } from "@/components/grocery/grocery-categories";
import { GroceryList } from "@/components/grocery/grocery-list";

export const metadata = { title: "식자재 구매" };

export default function IngredientsPage({ searchParams }: PageProps<"/ingredients">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8 md:pt-10">
      <h1 className="text-[24px] font-bold text-foreground md:text-[30px]">식자재 구매</h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        매장 운영에 필요한 채소, 양념, 식자재와 부자재를 구매하세요.
      </p>
      <p className="mt-3 flex items-start gap-1.5 rounded-2xl bg-muted/70 p-3.5 text-[12px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>
          메뉴 도입 상품(기본 팩·육류·수산)과는 별도로 담깁니다. 메뉴 도입 상품은 각 메뉴의{" "}
          <Link href="/menus" className="font-medium text-foreground underline underline-offset-2">
            완성 가이드
          </Link>
          에서 담을 수 있습니다.
        </span>
      </p>

      <Suspense fallback={<div aria-hidden className="mt-6 h-96 animate-pulse rounded-3xl bg-muted" />}>
        <GroceryLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function GroceryLoader({ searchParams }: { searchParams: PageProps<"/ingredients">["searchParams"] }) {
  const raw = (await searchParams).cat;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const active: GroceryCategory | undefined = GROCERY_CATEGORIES.find((c) => c.value === value)?.value;
  const { data, source } = await catalogApi.listGroceries();
  const items = active ? data.filter((i) => i.category === active) : data;

  const tabs = [{ value: undefined, label: "전체", count: data.length }, ...GROCERY_CATEGORIES.map((c) => ({
    value: c.value,
    label: c.label,
    count: data.filter((i) => i.category === c.value).length,
  }))];

  return (
    <>
      <nav aria-label="식자재 카테고리" className="scrollbar-none -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {tabs.map((t) => {
          const on = t.value === active;
          return (
            <Link
              key={t.label}
              href={t.value ? `/ingredients?cat=${t.value}` : "/ingredients"}
              scroll={false}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ring-1 transition-colors",
                on ? "bg-forest text-primary-foreground ring-forest" : "bg-card text-foreground/80 ring-border hover:ring-forest/40",
              )}
            >
              {t.label}
              <span className={cn("tabular text-[12px]", on ? "text-primary-foreground/75" : "text-muted-foreground")}>{t.count}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-5">
        <GroceryList items={items} />
      </div>
      <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
    </>
  );
}
