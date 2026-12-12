import Link from "next/link";
import { BadgeCheck, CircleDashed, Clock, Flame, Microwave, Snowflake, Soup, Utensils, type LucideIcon } from "lucide-react";
import { COOK_METHOD_LABEL, STORAGE_LABEL, type CookMethod } from "@addon/domain";
import { catalogApi, type EasyPackItem } from "@/lib/api";
import { formatMinutes, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FoodImage } from "@/components/common/food-image";
import { SampleNotice } from "@/components/common/sample-notice";

const METHOD_ICON: Partial<Record<CookMethod, LucideIcon>> = {
  MICROWAVE: Microwave,
  FRY: Flame,
  BOIL: Soup,
  REHEAT: Utensils,
};

type RawParams = Record<string, string | string[] | undefined>;

export async function EasyPackList({ searchParams }: { searchParams: Promise<RawParams> }) {
  const raw = (await searchParams).method;
  const { data: items, source } = await catalogApi.listEasyPacks();

  // 실제 상품에 존재하는 조리 방식만 필터로 노출
  const methods = [...new Set(items.map((i) => i.pack.cookMethod))];
  const method = methods.find((m) => m.toLowerCase() === (Array.isArray(raw) ? raw[0] : raw));
  const filtered = method ? items.filter((i) => i.pack.cookMethod === method) : items;

  return (
    <>
      <nav aria-label="조리 방식" className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        <FilterChip href="/easy-pack" active={!method} label="전체" count={items.length} />
        {methods.map((m) => {
          const Icon = METHOD_ICON[m];
          return (
            <FilterChip
              key={m}
              href={`/easy-pack?method=${m.toLowerCase()}`}
              active={method === m}
              label={COOK_METHOD_LABEL[m]}
              count={items.filter((i) => i.pack.cookMethod === m).length}
              icon={Icon}
            />
          );
        })}
      </nav>

      <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <li key={item.menu.id}>
            <EasyPackCard item={item} />
          </li>
        ))}
      </ul>

      <SampleNotice source={source} className="mt-12 border-t border-border/70 pt-6" />
    </>
  );
}

function FilterChip({
  href,
  active,
  label,
  count,
  icon: Icon,
}: {
  href: string;
  active: boolean;
  label: string;
  count: number;
  icon?: LucideIcon;
}) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ring-1 transition-colors",
        active ? "bg-brown text-primary-foreground ring-brown" : "bg-card text-foreground/80 ring-border hover:ring-brown/40",
      )}
    >
      {Icon && <Icon className="size-4" strokeWidth={1.8} aria-hidden />}
      {label}
      <span className={cn("tabular text-[12px]", active ? "text-primary-foreground/75" : "text-muted-foreground")}>{count}</span>
    </Link>
  );
}

/** EASY PACK 카드: 조리 방식·시간을 가장 먼저 보여준다 */
function EasyPackCard({ item }: { item: EasyPackItem }) {
  const { menu, pack } = item;
  const Icon = METHOD_ICON[pack.cookMethod] ?? Utensils;
  const verified = menu.verification === "VERIFIED";

  return (
    <article className="overflow-hidden rounded-3xl bg-card shadow-soft ring-1 ring-border/60">
      <Link href={`/menus/${menu.slug}`} className="block">
        <div className="relative">
          <FoodImage
            name={menu.name}
            cookMethod={pack.cookMethod}
            src={menu.imageUrl}
            showLabel={false}
            className="aspect-[16/10] w-full"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          />
          {/* 조리 방식 · 시간 */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-card/95 py-1.5 pl-2 pr-3.5 shadow-sm">
            <span className="flex size-7 items-center justify-center rounded-full bg-brown-soft text-brown">
              <Icon className="size-4" strokeWidth={1.8} aria-hidden />
            </span>
            <span className="text-[13px] font-semibold text-foreground">{COOK_METHOD_LABEL[pack.cookMethod]}</span>
            <span className="tabular text-[13px] text-muted-foreground">{formatMinutes(menu.cookMinutes)}</span>
          </div>
        </div>

        <div className="p-4">
          <h2 className="text-[17px] font-bold text-foreground">{menu.name}</h2>
          <p className="mt-0.5 line-clamp-1 text-[13px] text-muted-foreground">{menu.tagline}</p>

          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
            <div className="flex items-center gap-1">
              <dt className="sr-only">보관</dt>
              <Snowflake className="size-3.5" aria-hidden />
              <dd>{STORAGE_LABEL[pack.storage]}</dd>
            </div>
            <div className="flex items-center gap-1">
              <dt className="sr-only">중량</dt>
              <dd className="tabular">
                {pack.netWeightG}g · {pack.servingsPerPack}인분
              </dd>
            </div>
            <div className="flex items-center gap-1">
              <dt className="sr-only">조리 단계</dt>
              <Clock className="size-3.5" aria-hidden />
              <dd className="tabular">{pack.baseCookSteps.length}단계 조리</dd>
            </div>
          </dl>

          <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
            <span className="text-[12px] text-muted-foreground">
              예상 원가 (1인분)
              <span className={cn("ml-2 inline-flex items-center gap-1 font-medium", verified ? "text-forest" : "")}>
                {verified ? <BadgeCheck className="size-3.5" aria-hidden /> : <CircleDashed className="size-3.5" aria-hidden />}
                {verified ? "검증 완료" : menu.verification === "IN_REVIEW" ? "검증 진행 중" : "검증 전"}
              </span>
            </span>
            <span className="tabular text-[17px] font-bold text-foreground">{formatWon(menu.estimatedCost)}</span>
          </div>
        </div>
      </Link>
      <div className="grid grid-cols-2 border-t border-border/70 text-[13px] font-medium">
        <Link href={`/packs/${pack.slug}`} className="flex h-11 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground">
          상품 정보
        </Link>
        <Link
          href={`/menus/${menu.slug}`}
          className="flex h-11 items-center justify-center border-l border-border/70 text-forest hover:bg-forest-soft/60"
        >
          완성 가이드
        </Link>
      </div>
    </article>
  );
}
