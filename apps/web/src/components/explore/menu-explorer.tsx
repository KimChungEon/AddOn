import Form from "next/form";
import Link from "next/link";
import { BadgeCheck, ChevronRight, Search, X } from "lucide-react";
import type { BaseProduct } from "@addon/domain";
import { catalogApi, type MenuSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SampleNotice } from "@/components/common/sample-notice";
import { CompositionFormula } from "@/components/menu/composition-formula";
import { MenuCard, MenuRow } from "@/components/menu/menu-card";
import {
  CATEGORIES,
  exploreHref,
  packFilterAvailable,
  parseExploreParams,
  toMenuFilter,
  type ExploreState,
} from "./explore-params";

type RawParams = Record<string, string | string[] | undefined>;

export async function MenuExplorer({ searchParams }: { searchParams: Promise<RawParams> }) {
  const state = parseExploreParams(await searchParams);
  const { data: allPacks, source } = await catalogApi.listBasePacks();
  const basePacks = allPacks.filter((p) => p.kind === "BASE_PACK");
  const activePack = state.pack && packFilterAvailable(state.cat) ? basePacks.find((p) => p.slug === state.pack) : undefined;
  const { data: menus } = await catalogApi.listMenus(toMenuFilter(state, activePack?.id));

  // ADDON PLUS 탭에서 필터·검색이 없으면 기본 팩별로 묶어서 보여준다
  const groupByPack = state.cat === "plus" && !activePack && !state.q;

  return (
    <>
      <SearchBar state={state} />
      <CategoryTabs state={state} />
      <CategoryIntro state={state} />
      {packFilterAvailable(state.cat) && <PackChips state={state} packs={basePacks} />}

      {activePack && <ActivePackBanner pack={activePack} />}

      <div className="mb-4 mt-6 flex items-center justify-between">
        <p className="text-[14px] text-muted-foreground">
          {state.q && (
            <>
              <strong className="font-semibold text-foreground">‘{state.q}’</strong> 검색 결과{" "}
            </>
          )}
          <span className="tabular font-semibold text-foreground">{menus.length}</span>개 메뉴
        </p>
        {(state.q || activePack) && (
          <Link
            href={exploreHref({ cat: state.cat })}
            className="flex h-9 items-center gap-1 rounded-full px-3 text-[13px] text-muted-foreground hover:bg-muted"
          >
            <X className="size-3.5" aria-hidden /> 조건 초기화
          </Link>
        )}
      </div>

      {menus.length === 0 ? (
        <EmptyState state={state} />
      ) : groupByPack ? (
        <div className="space-y-10">
          {basePacks.map((pack) => {
            const group = menus.filter((m) => m.basePack.id === pack.id);
            if (group.length === 0) return null;
            return (
              <section key={pack.id} aria-labelledby={`group-${pack.slug}`}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 id={`group-${pack.slug}`} className="text-[16px] font-bold text-foreground">
                    {pack.name} <span className="ml-1 text-[13px] font-medium text-olive">메뉴 {group.length}</span>
                  </h2>
                  <Link
                    href={`/packs/${pack.slug}`}
                    className="-mr-2 flex h-9 shrink-0 items-center gap-0.5 px-2 text-[13px] text-muted-foreground hover:text-foreground"
                  >
                    기본 팩 정보 <ChevronRight className="size-4" aria-hidden />
                  </Link>
                </div>
                <MenuResults menus={group} />
              </section>
            );
          })}
        </div>
      ) : (
        <MenuResults menus={menus} />
      )}

      <SampleNotice source={source} className="mt-12 border-t border-border/70 pt-6" />
    </>
  );
}

function MenuResults({ menus }: { menus: MenuSummary[] }) {
  return (
    <>
      {/* 모바일: 가로형 리스트 */}
      <div className="grid gap-3 md:hidden">
        {menus.map((m) => (
          <MenuRow key={m.id} menu={m} />
        ))}
      </div>
      {/* 태블릿·데스크톱: 카드 그리드 */}
      <div className="hidden gap-5 md:grid md:grid-cols-3 lg:grid-cols-4">
        {menus.map((m) => (
          <MenuCard key={m.id} menu={m} />
        ))}
      </div>
    </>
  );
}

function SearchBar({ state }: { state: ExploreState }) {
  return (
    <Form action="/menus" className="md:max-w-xl">
      {state.cat !== "all" && <input type="hidden" name="cat" value={state.cat} />}
      {state.pack && packFilterAvailable(state.cat) && <input type="hidden" name="pack" value={state.pack} />}
      <label htmlFor="menu-search" className="sr-only">
        메뉴 검색
      </label>
      <div className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 shadow-soft ring-1 ring-border focus-within:ring-2 focus-within:ring-olive/60">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          id="menu-search"
          name="q"
          type="search"
          defaultValue={state.q}
          placeholder="메뉴, 기본 팩, 재료로 검색"
          className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground/70"
        />
      </div>
    </Form>
  );
}

function CategoryTabs({ state }: { state: ExploreState }) {
  return (
    <nav aria-label="메뉴 카테고리" className="mt-5">
      <ul className="grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1 md:inline-grid md:w-auto md:grid-cols-[repeat(4,auto)]">
        {CATEGORIES.map((c) => {
          const active = state.cat === c.value;
          return (
            <li key={c.value}>
              <Link
                href={exploreHref({ cat: c.value, q: state.q, pack: state.pack })}
                scroll={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center justify-center whitespace-nowrap rounded-xl px-1 text-[13px] font-semibold transition-colors md:px-5",
                  active ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function CategoryIntro({ state }: { state: ExploreState }) {
  if (state.cat === "easy") {
    return (
      <div className="mt-4 rounded-2xl bg-brown-soft/60 p-4">
        <CompositionFormula type="EASY_PACK" />
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          추가 재료 없이 원팩 하나로 완성합니다. 전자레인지·튀김·끓이기·데우기처럼 조리가 간단합니다.
        </p>
      </div>
    );
  }
  if (state.cat === "plus") {
    return (
      <div className="mt-4 rounded-2xl bg-olive-soft/60 p-4">
        <CompositionFormula type="ADDON_PLUS" />
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          기본 팩 하나에 고기·해산물 등 추가 재료를 더해 여러 완성 메뉴로 확장합니다.
        </p>
      </div>
    );
  }
  if (state.cat === "verified") {
    return (
      <div className="mt-4 flex gap-2.5 rounded-2xl bg-forest-soft/70 p-4 text-[13px] leading-relaxed text-forest">
        <BadgeCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>테스트 키친에서 조리 시간과 완성도 검증을 마친 메뉴만 모았습니다. (현재는 샘플 검증 기록)</p>
      </div>
    );
  }
  return null;
}

function PackChips({ state, packs }: { state: ExploreState; packs: BaseProduct[] }) {
  return (
    <div className="mt-4">
      <p className="mb-2 text-[12px] font-medium text-muted-foreground">기본 팩으로 보기</p>
      <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        {packs.map((p) => {
          const active = state.pack === p.slug;
          return (
            <Link
              key={p.id}
              href={exploreHref({ ...state, pack: active ? undefined : p.slug })}
              scroll={false}
              aria-current={active ? "true" : undefined}
              className={cn(
                "flex h-9 shrink-0 items-center rounded-full px-3.5 text-[13px] font-medium ring-1 transition-colors",
                active
                  ? "bg-olive text-primary-foreground ring-olive"
                  : "bg-card text-foreground/80 ring-border hover:ring-olive/50",
              )}
            >
              {p.name.replace(/ (기본 팩|양념 팩|소스 팩)$/, "")}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ActivePackBanner({ pack }: { pack: BaseProduct }) {
  return (
    <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-border/60 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-olive">BASE PACK</p>
        <p className="mt-0.5 text-[16px] font-bold text-foreground">{pack.name}</p>
        <p className="mt-0.5 text-[13px] text-muted-foreground">{pack.summary}</p>
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2">
        <Link
          href={`/packs/${pack.slug}`}
          className="flex h-10 items-center justify-center rounded-xl bg-card px-4 text-[13px] font-medium ring-1 ring-border hover:bg-muted"
        >
          기본 팩 상세
        </Link>
        <Link
          href={`/addon-plus?pack=${pack.slug}`}
          className="flex h-10 items-center justify-center rounded-xl bg-forest px-4 text-[13px] font-medium text-primary-foreground hover:bg-forest/90"
        >
          직접 구성하기
        </Link>
      </div>
    </div>
  );
}

function EmptyState({ state }: { state: ExploreState }) {
  return (
    <div className="rounded-2xl bg-card px-6 py-12 text-center ring-1 ring-border/60">
      <p className="text-[15px] font-semibold text-foreground">조건에 맞는 메뉴가 없습니다</p>
      <p className="mt-1 text-[13px] text-muted-foreground">다른 검색어나 카테고리를 선택해 보세요.</p>
      <Link
        href={exploreHref({ cat: state.cat })}
        className="mt-5 inline-flex h-10 items-center rounded-xl px-5 text-[13px] font-medium ring-1 ring-border hover:bg-muted"
      >
        조건 초기화
      </Link>
    </div>
  );
}
