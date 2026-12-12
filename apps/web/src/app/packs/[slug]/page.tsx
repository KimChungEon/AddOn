import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock, Factory, Package, Refrigerator, Scale, Users } from "lucide-react";
import { COOK_METHOD_LABEL, STORAGE_LABEL } from "@addon/domain";
import { catalogApi } from "@/lib/api";
import { formatMinutes, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FoodImage } from "@/components/common/food-image";
import { SampleNotice } from "@/components/common/sample-notice";
import { CompositionFormula } from "@/components/menu/composition-formula";
import { DerivedMenuList } from "@/components/menu/derived-menu-list";
import { MenuRow } from "@/components/menu/menu-card";
import { Button } from "@/components/ui/button";

export async function generateStaticParams() {
  const { data } = await catalogApi.listBasePacks();
  return data.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/packs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await catalogApi.getBasePack(slug);
  return { title: data?.pack.name ?? "기본 팩" };
}

export default async function PackDetailPage({ params }: PageProps<"/packs/[slug]">) {
  const { slug } = await params;
  const { data, source } = await catalogApi.getBasePack(slug);
  if (!data) notFound();

  const { pack, manufacturer, menus } = data;
  const isEasy = pack.kind === "EASY_PACK";
  const perServing = Math.round(pack.supplyPrice / pack.servingsPerPack);

  const specs = [
    { icon: Factory, label: "제조사", value: manufacturer ? `${manufacturer.name} · ${manufacturer.region}` : "-" },
    { icon: Scale, label: "제품 중량", value: `${pack.netWeightG.toLocaleString("ko-KR")}g` },
    { icon: Users, label: "구성", value: `${pack.servingsPerPack}인분` },
    { icon: Refrigerator, label: "보관", value: STORAGE_LABEL[pack.storage] },
    { icon: Clock, label: "기본 조리", value: `${COOK_METHOD_LABEL[pack.cookMethod]} · 약 ${formatMinutes(pack.baseCookMinutes)}` },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 pt-3 md:px-8 md:pt-8">
      <Link
        href={isEasy ? "/menus?cat=easy" : "/menus?cat=plus"}
        className="-ml-2 inline-flex h-10 items-center gap-0.5 rounded-full px-2 text-[13px] text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        메뉴 탐색
      </Link>

      <div className="mt-2 md:grid md:grid-cols-2 md:gap-10">
        <FoodImage
          name={pack.name}
          cookMethod={pack.cookMethod}
          src={pack.imageUrl}
          className="aspect-[4/3] w-full rounded-3xl md:sticky md:top-24 md:self-start"
          sizes="(min-width: 768px) 50vw, 100vw"
        />

        <div className="mt-6 md:mt-0">
          <span
            className={cn(
              "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold tracking-[0.06em]",
              isEasy ? "bg-brown-soft text-brown" : "bg-olive-soft text-olive",
            )}
          >
            <Package className="size-3.5" aria-hidden />
            {isEasy ? "EASY PACK · 원팩 상품" : "ADDON PLUS 기본 팩"}
          </span>
          <h1 className="mt-3 text-[24px] font-bold leading-snug text-foreground md:text-[30px]">{pack.name}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{pack.summary}</p>

          {/* 예상 공급가 */}
          <div className="mt-5 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-border/60">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] text-muted-foreground">예상 공급가 (1팩)</span>
              <span className="tabular text-[22px] font-bold text-foreground">{formatWon(pack.supplyPrice)}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between text-[13px] text-muted-foreground">
              <span>1인분 환산</span>
              <span className="tabular font-semibold text-foreground/80">{formatWon(perServing)}</span>
            </div>
            <p className="mt-3 border-t border-border/70 pt-3 text-[12px] text-muted-foreground">
              공급가는 샘플 값이며 실제 거래 가격과 다릅니다.
            </p>
          </div>

          {/* 제품 정보 */}
          <section className="mt-8" aria-labelledby="spec">
            <h2 id="spec" className="text-[17px] font-bold text-foreground">
              제품 정보
            </h2>
            <dl className="mt-3 divide-y divide-border/70 rounded-2xl bg-card px-4 ring-1 ring-border/60">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-3.5">
                  <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.8} aria-hidden />
                  <dt className="w-20 shrink-0 text-[13px] text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 flex-1 text-right text-[14px] font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[14px] leading-relaxed text-foreground/80">{pack.description}</p>
          </section>

          {/* 기본 조리 방법 */}
          <section className="mt-8" aria-labelledby="base-cook">
            <h2 id="base-cook" className="text-[17px] font-bold text-foreground">
              기본 조리 방법 <span className="text-[13px] font-medium text-muted-foreground">· 팩 단독 기준</span>
            </h2>
            <ol className="mt-3 space-y-2.5">
              {pack.baseCookSteps.map((step, i) => (
                <li key={i} className="flex gap-3 rounded-2xl bg-card p-4 ring-1 ring-border/60">
                  <span className="tabular flex size-6 shrink-0 items-center justify-center rounded-full bg-forest text-[12px] font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-[14px] leading-relaxed text-foreground/90">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* 이 팩으로 만들 수 있는 메뉴 */}
          <section className="mt-10" aria-labelledby="derived">
            {isEasy ? (
              <>
                <h2 id="derived" className="text-[17px] font-bold text-foreground">
                  완성 메뉴
                </h2>
                <CompositionFormula type="EASY_PACK" className="mt-2" />
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  이 상품은 추가 재료 없이 원팩 하나로 완성되는 EASY PACK입니다.
                </p>
                <div className="mt-4 grid gap-3">
                  {menus.map((m) => (
                    <MenuRow key={m.id} menu={m} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 id="derived" className="text-[17px] font-bold text-foreground">
                  이 팩으로 만들 수 있는 메뉴 <span className="text-olive">{menus.length}</span>
                </h2>
                <CompositionFormula type="ADDON_PLUS" className="mt-2" />
                <div className="mt-4">
                  <DerivedMenuList menus={menus} />
                </div>
                <div className="mt-5 rounded-2xl bg-olive-soft/60 p-4">
                  <p className="text-[14px] font-semibold text-foreground">원하는 재료로 직접 구성해 보세요</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                    추가 재료와 사용량을 바꾸면 예상 원가가 바로 계산됩니다.
                  </p>
                  <Button asChild className="mt-3 h-12 w-full rounded-xl text-[15px]">
                    <Link href={`/addon-plus?pack=${pack.slug}`}>이 팩으로 메뉴 구성하기</Link>
                  </Button>
                </div>
              </>
            )}
          </section>

          <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
        </div>
      </div>
    </main>
  );
}
