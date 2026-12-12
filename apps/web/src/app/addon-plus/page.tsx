import { Suspense } from "react";
import { catalogApi } from "@/lib/api";
import { SampleNotice } from "@/components/common/sample-notice";
import { MenuBuilder } from "@/components/builder/menu-builder";
import { CompositionBuilder } from "@/components/builder/composition-builder";
import { CompositionFormula } from "@/components/menu/composition-formula";

export const metadata = { title: "ADDON PLUS 메뉴 만들기" };

export default function AddonPlusPage({ searchParams }: PageProps<"/addon-plus">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8 md:pt-10 lg:pb-0">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-olive">ADDON PLUS</p>
      <h1 className="mt-1 text-[24px] font-bold text-foreground md:text-[30px]">메뉴 만들기</h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        기본 팩에 재료를 더해 메뉴를 구성하고, 예상 원가를 바로 확인하세요.
      </p>
      <CompositionFormula type="ADDON_PLUS" className="mb-6 mt-3" />

      <Suspense fallback={<BuilderSkeleton />}>
        <BuilderLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BuilderLoader({ searchParams }: { searchParams: PageProps<"/addon-plus">["searchParams"] }) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const { data, source } = await catalogApi.getBuilderData();
  const compositionId = one(params.composition);
  if (compositionId) {
    return (
      <>
        <CompositionBuilder data={data} compositionId={compositionId} />
        <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
      </>
    );
  }
  // ?menu= 가 있으면 그 메뉴의 기본 팩과 구성으로, 없으면 ?pack= 의 기본 팩으로 시작
  const variant = data.variants.find((v) => v.slug === one(params.menu));
  const initial =
    data.packs.find((p) => p.id === variant?.baseProductId) ??
    data.packs.find((p) => p.slug === one(params.pack)) ??
    data.packs[0];

  return (
    <>
      {/* key: URL 의 팩이 바뀌면 구성 상태를 새로 시작 */}
      <MenuBuilder key={`${initial.id}:${variant?.id ?? ""}`} data={data} initialPackId={initial.id} initialVariantId={variant?.id} />
      <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
    </>
  );
}

function BuilderSkeleton() {
  return (
    <div aria-hidden className="animate-pulse space-y-4">
      <div className="h-56 rounded-3xl bg-muted" />
      <div className="h-72 rounded-3xl bg-muted" />
    </div>
  );
}
