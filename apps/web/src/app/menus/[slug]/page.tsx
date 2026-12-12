import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { MENU_TYPE_DESCRIPTION } from "@addon/domain";
import { catalogApi } from "@/lib/api";
import { formatMinutes, formatWon } from "@/lib/format";
import { FoodImage } from "@/components/common/food-image";
import { SampleNotice } from "@/components/common/sample-notice";
import {
  CompositionSection,
  CookStepsSection,
  GuideCostSection,
  GuideSection,
  GuideSectionNav,
  PlatingSection,
  VerificationSection,
} from "@/components/guide/guide-sections";
import { GuideActions } from "@/components/guide/guide-actions";
import { TrackRecentView } from "@/components/guide/track-recent-view";
import { DerivedMenuList } from "@/components/menu/derived-menu-list";
import { MenuTypeBadge } from "@/components/menu/menu-type-badge";
import { VerificationBadge } from "@/components/menu/verification-badge";

export async function generateStaticParams() {
  const { data } = await catalogApi.listMenus();
  return data.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/menus/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await catalogApi.getMenuDetail(slug);
  return { title: data ? `${data.menu.name} 완성 가이드` : "메뉴 완성 가이드" };
}

const NAV = [
  { id: "composition", label: "구성" },
  { id: "steps", label: "조리 순서" },
  { id: "plating", label: "플레이팅" },
  { id: "cost", label: "원가" },
  { id: "verification", label: "검증" },
];

export default async function MenuGuidePage({ params }: PageProps<"/menus/[slug]">) {
  const { slug } = await params;
  const { data: detail, source } = await catalogApi.getMenuDetail(slug);
  if (!detail) notFound();

  const { menu, summary, pack, siblings } = detail;
  const isEasy = menu.type === "EASY_PACK";

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-3 md:px-8 md:pb-0 md:pt-8">
      <Link
        href={isEasy ? "/easy-pack" : `/menus?cat=plus&pack=${pack.slug}`}
        className="-ml-2 inline-flex h-10 items-center gap-0.5 rounded-full px-2 text-[13px] text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" aria-hidden />
        {isEasy ? "EASY PACK" : `${pack.name} 메뉴`}
      </Link>

      <div className="mt-2 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10">
        {/* 완성 음식 사진 + 핵심 정보 */}
        <div className="md:sticky md:top-24 md:self-start">
          <FoodImage
            name={menu.name}
            cookMethod={summary.cookMethod}
            src={menu.imageUrl}
            className="aspect-[4/3] w-full rounded-3xl"
            sizes="(min-width: 768px) 45vw, 100vw"
          />
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <MenuTypeBadge type={menu.type} />
            <VerificationBadge state={summary.verification} />
          </div>
          <h1 className="mt-2.5 text-[26px] font-bold leading-snug text-foreground md:text-[30px]">{menu.name}</h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{menu.tagline}</p>

          <dl className="mt-5 grid grid-cols-3 divide-x divide-border/70 rounded-2xl bg-card py-3.5 shadow-soft ring-1 ring-border/60">
            <div className="px-3 text-center">
              <dt className="text-[11px] text-muted-foreground">예상 원가</dt>
              <dd className="tabular mt-0.5 text-[16px] font-bold text-foreground">{formatWon(summary.estimatedCost)}</dd>
            </div>
            <div className="px-3 text-center">
              <dt className="text-[11px] text-muted-foreground">조리 시간</dt>
              <dd className="tabular mt-0.5 text-[16px] font-bold text-foreground">{formatMinutes(summary.cookMinutes)}</dd>
            </div>
            <div className="px-3 text-center">
              <dt className="text-[11px] text-muted-foreground">구성</dt>
              <dd className="mt-0.5 text-[14px] font-bold leading-6 text-foreground">
                {isEasy ? "원팩" : `팩 + ${summary.addonCount}종`}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-[14px] leading-relaxed text-foreground/80">{menu.description}</p>
          <p className="mt-2 text-[12px] text-muted-foreground">{MENU_TYPE_DESCRIPTION[menu.type]}</p>
          <TrackRecentView slug={menu.slug} />
          <GuideActions
            slug={menu.slug}
            menuName={menu.name}
            pack={pack}
            basePackQuantity={menu.basePackQuantity}
            ingredients={menu.ingredients}
            ingredientInfo={detail.lines.map((l) => l.ingredient)}
            suppliers={detail.suppliers}
          />
        </div>

        {/* 가이드 본문 */}
        <div className="mt-6 md:mt-0">
          <GuideSectionNav items={NAV} />
          <div className="mt-6 space-y-10">
            <CompositionSection detail={detail} />
            <CookStepsSection steps={menu.steps} />
            <PlatingSection plating={menu.plating} />
            <GuideCostSection detail={detail} />
            <VerificationSection verification={menu.verification} />

            {siblings.length > 0 && (
              <GuideSection id="siblings" title={`${pack.name}로 만드는 다른 메뉴`}>
                <DerivedMenuList menus={siblings} />
              </GuideSection>
            )}
          </div>
          <SampleNotice source={source} className="mt-12 border-t border-border/70 pt-6" />
        </div>
      </div>
    </main>
  );
}
