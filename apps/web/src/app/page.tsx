import { MENU_TYPE_DESCRIPTION } from "@addon/domain";
import { catalogApi } from "@/lib/api";
import { Rail, railItem } from "@/components/common/rail";
import { SampleNotice } from "@/components/common/sample-notice";
import { SectionHeader } from "@/components/common/section-header";
import { FeaturedPack } from "@/components/home/featured-pack";
import { HomeHero } from "@/components/home/home-hero";
import { QuickActions } from "@/components/home/quick-actions";
import { CompositionFormula } from "@/components/menu/composition-formula";
import { MenuCard, MenuRow } from "@/components/menu/menu-card";

export default async function HomePage() {
  const { data: feed, source } = await catalogApi.getHomeFeed();
  const featuredIds = new Set(feed.featured?.menus.map((m) => m.id));
  const otherPlusMenus = feed.plusMenus.filter((m) => !featuredIds.has(m.id));

  return (
    <main className="mx-auto max-w-6xl px-5 md:px-8">
      <HomeHero menuCount={feed.counts.menus} basePackCount={feed.counts.basePacks} />

      <div className="mt-6">
        <QuickActions />
      </div>
      <SampleNotice source={source} className="mt-4" />

      {/* 1. 인기 있는 메뉴 — 완성 메뉴를 가장 먼저 */}
      <section className="mt-10 md:mt-14" aria-labelledby="popular">
        <SectionHeader id="popular" eyebrow="POPULAR" title="인기 있는 메뉴" href="/menus" />
        <Rail>
          {feed.popular.map((m) => (
            <MenuCard key={m.id} menu={m} className={railItem} />
          ))}
        </Rail>
      </section>

      {/* 2. ADDON PLUS — 기본 팩 하나에서 여러 메뉴로 */}
      <section className="mt-12 md:mt-16" aria-labelledby="addon-plus">
        <SectionHeader id="addon-plus"
          eyebrow="ADDON PLUS"
          title="한 팩으로, 여러 메뉴를"
          description={MENU_TYPE_DESCRIPTION.ADDON_PLUS}
          href="/addon-plus"
          linkLabel="메뉴 만들기"
        />
        <CompositionFormula type="ADDON_PLUS" className="-mt-1 mb-4" />
        {feed.featured && <FeaturedPack featured={feed.featured} />}

        <h3 className="mb-3 mt-8 text-[15px] font-semibold text-foreground">다른 ADDON PLUS 메뉴</h3>
        <Rail>
          {otherPlusMenus.map((m) => (
            <MenuCard key={m.id} menu={m} className={railItem} />
          ))}
        </Rail>
      </section>

      {/* 3. EASY PACK — 원팩 간편 조리 */}
      <section className="mt-12 md:mt-16" aria-labelledby="easy-pack">
        <SectionHeader id="easy-pack"
          eyebrow="EASY PACK"
          title="원팩으로 끝나는 간편 조리"
          description={MENU_TYPE_DESCRIPTION.EASY_PACK}
          href="/easy-pack"
        />
        <CompositionFormula type="EASY_PACK" className="-mt-1 mb-4" />
        <Rail>
          {feed.easyPacks.map((m) => (
            <MenuCard key={m.id} menu={m} className={railItem} />
          ))}
        </Rail>
      </section>

      {/* 4. 추천 메뉴 */}
      <section className="mt-12 md:mt-16" aria-labelledby="recommended">
        <SectionHeader id="recommended" eyebrow="FOR YOUR STORE" title="추천 메뉴" description="매장 라인업을 넓히기 좋은 메뉴입니다." />
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {feed.recommended.map(({ menu, reason }) => (
            <MenuRow key={menu.id} menu={menu} note={reason} />
          ))}
        </div>
      </section>

      <footer className="mt-14 border-t border-border/70 pt-6">
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          예상 원가는 기본 팩 공급가와 추가 재료 사용량으로 계산한 1인분 기준 값입니다. ADDON의 목표 재료
          원가율은 35%이며, 모든 메뉴에서 보장되는 수치는 아닙니다.
        </p>
      </footer>
    </main>
  );
}
