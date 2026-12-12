import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { marketApi } from "@/lib/api";
import { PriceAnalysis } from "@/components/analysis/price-analysis";
import { SampleNotice } from "@/components/common/sample-notice";

export const metadata = { title: "AI 상권 분석 · 가격 추천" };

export default function AnalysisPage({ searchParams }: PageProps<"/analysis">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-6 md:px-8 md:pt-10">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-olive">PRICE ANALYSIS</p>
      <h1 className="mt-1 text-[24px] font-bold text-foreground md:text-[30px]">AI 상권 분석 · 가격 추천</h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        매장 상권과 주변 경쟁 메뉴 가격으로 적정 판매가를 추천합니다.
      </p>

      {/* AI 미연결 상태를 명확히 표시 */}
      <div className="mb-6 mt-4 flex gap-2.5 rounded-2xl bg-brown-soft/70 p-4 text-[13px] leading-relaxed text-brown">
        <Sparkles className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          <strong className="font-semibold">AI 연결 전 샘플 결과입니다.</strong> 상권 정보와 경쟁 가격은 가상의 샘플이며, 원가와
          추천가는 화면에 공개된 고정 공식으로 계산합니다.
        </p>
      </div>

      <Suspense fallback={<div aria-hidden className="h-[600px] animate-pulse rounded-3xl bg-muted" />}>
        <AnalysisLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function AnalysisLoader({ searchParams }: { searchParams: PageProps<"/analysis">["searchParams"] }) {
  const { menu } = await searchParams;
  const slug = Array.isArray(menu) ? menu[0] : menu;
  const { data, source } = await marketApi.getAnalysisContext();
  const initial = data.menus.find((m) => m.slug === slug) ?? data.menus[0];

  return (
    <>
      <PriceAnalysis key={initial.id} context={data} initialMenuId={initial.id} />
      <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
    </>
  );
}
