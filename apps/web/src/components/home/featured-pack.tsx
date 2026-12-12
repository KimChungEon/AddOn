import Link from "next/link";
import { STORAGE_LABEL } from "@addon/domain";
import type { BasePackWithMenus } from "@/lib/api";
import { FoodImage } from "@/components/common/food-image";
import { DerivedMenuList } from "@/components/menu/derived-menu-list";
import { Button } from "@/components/ui/button";
import { formatWon } from "@/lib/format";

/**
 * ADDON 핵심 구조 시각화: 하나의 기본 팩 → 여러 완성 메뉴
 */
export function FeaturedPack({ featured }: { featured: BasePackWithMenus }) {
  const { pack, menus } = featured;
  return (
    <div className="overflow-hidden rounded-3xl bg-card shadow-soft ring-1 ring-border/60 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* 기본 팩 */}
      <div className="flex gap-4 p-5 md:flex-col md:border-r md:border-border/70 md:p-7">
        <FoodImage
          name={pack.name}
          cookMethod={pack.cookMethod}
          src={pack.imageUrl}
          showLabel={false}
          className="size-[84px] shrink-0 rounded-2xl md:aspect-[4/3] md:size-auto md:w-full"
        />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-olive">BASE PACK</p>
          <h3 className="mt-1 text-[18px] font-bold text-foreground">{pack.name}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{pack.summary}</p>
          <p className="tabular mt-2 text-[12px] text-muted-foreground">
            {pack.netWeightG}g · {pack.servingsPerPack}인분 · {STORAGE_LABEL[pack.storage]} · 예상 공급가{" "}
            <span className="font-semibold text-foreground">{formatWon(pack.supplyPrice)}</span>
          </p>
        </div>
      </div>

      {/* 파생 메뉴 */}
      <div className="border-t border-border/70 bg-ivory/60 p-5 md:border-t-0 md:p-7">
        <p className="mb-3 text-[13px] font-semibold text-foreground">
          이 팩으로 만드는 메뉴 <span className="text-olive">{menus.length}</span>
        </p>
        <DerivedMenuList menus={menus} />

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Button asChild variant="outline" className="h-11 rounded-xl bg-card text-[14px]">
            <Link href={`/packs/${pack.slug}`}>기본 팩 상세</Link>
          </Button>
          <Button asChild className="h-11 rounded-xl text-[14px]">
            <Link href={`/addon-plus?pack=${pack.slug}`}>직접 구성하기</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
