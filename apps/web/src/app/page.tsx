import { accountApi, catalogApi, marketApi } from "@/lib/api";
import { recommendedWithinTarget } from "@/lib/home";
import { AiPriceCard } from "@/components/home/ai-price-card";
import { PopularMenuList } from "@/components/home/popular-menu-list";
import { PopularPackCard } from "@/components/home/popular-pack-card";
import { QuickActions } from "@/components/home/quick-actions";
import { StatTiles } from "@/components/home/stat-tiles";
import { StoreBar } from "@/components/home/store-bar";
import { TodayHeading } from "@/components/home/today-heading";

export default async function HomePage() {
  const [{ data: feed, source }, { data: account }, { data: market }] = await Promise.all([
    catalogApi.getHomeFeed(),
    accountApi.getAccount(),
    marketApi.getAnalysisContext(),
  ]);
  const picks = recommendedWithinTarget(feed, market);

  return (
    <main data-surface="app" className="mx-auto max-w-[640px] px-5 pt-4">
      <StoreBar seed={account} />

      <div className="mt-6">
        <TodayHeading title="오늘의 메뉴 제안" description="내 매장 상권 기준으로 골랐어요" />
      </div>

      <div className="mt-5 space-y-2.5">
        <AiPriceCard count={picks.menus.length} areaName={picks.areaName} />
        <StatTiles />
      </div>

      <div className="mt-7">
        <QuickActions />
      </div>

      <div className="mt-6 space-y-3">
        {feed.featured && <PopularPackCard featured={feed.featured} />}
        <PopularMenuList menus={feed.popular} />
      </div>

      <footer className="mt-8 space-y-1 px-1 text-[12px] leading-relaxed text-app-sub">
        <p>
          예상 원가는 기본 팩 공급가와 추가 재료 사용량으로 계산한 1인분 기준 값입니다. 목표 재료 원가율 35%는 목표치이며
          모든 메뉴에서 보장되지 않습니다.
        </p>
        {source === "mock" && (
          <p>현재 매장·공급가·원가·검증·AI 가격 분석 정보는 샘플 데이터이며, 실제 공급가나 시장조사 결과가 아닙니다.</p>
        )}
        <p>
          사진은 실제 메뉴 사진이 아닌 임시 이미지입니다 (Wikimedia Commons 자유 라이선스 ·{" "}
          <a href="/images/CREDITS.md" className="underline underline-offset-2">
            출처
          </a>
          ).
        </p>
      </footer>
    </main>
  );
}
