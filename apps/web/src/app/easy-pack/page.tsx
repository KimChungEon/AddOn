import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EasyPackList } from "@/components/easy-pack/easy-pack-list";
import { CompositionFormula } from "@/components/menu/composition-formula";

export const metadata = { title: "EASY PACK" };

export default function EasyPackPage({ searchParams }: PageProps<"/easy-pack">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-6 md:px-8 md:pt-10">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-brown">EASY PACK</p>
      <h1 className="mt-1 text-[24px] font-bold text-foreground md:text-[30px]">원팩으로 끝나는 간편 조리</h1>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        추가 재료 없이 상품 하나로 완성됩니다. 조리 인력과 시간이 부족한 시간대에 운영하기 좋습니다.
      </p>
      <CompositionFormula type="EASY_PACK" className="mt-3" />

      {/* EASY PACK 과 ADDON PLUS 의 차이 — 등급이 아닌 구성 방식의 차이 */}
      <div className="mt-5 grid grid-cols-2 gap-2.5 md:max-w-2xl">
        <div className="rounded-2xl bg-brown-soft/70 p-4">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-brown">EASY PACK</p>
          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-foreground/80">
            <li>원팩 하나로 완성</li>
            <li>전자레인지·튀김·끓이기</li>
            <li>재료 손질 없음</li>
          </ul>
        </div>
        <Link href="/addon-plus" className="group rounded-2xl bg-olive-soft/70 p-4 transition-colors hover:bg-olive-soft">
          <p className="flex items-center justify-between text-[12px] font-semibold tracking-[0.06em] text-olive">
            ADDON PLUS
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </p>
          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed text-foreground/80">
            <li>기본 팩 + 추가 재료</li>
            <li>재료로 메뉴 확장</li>
            <li>매장별 구성 가능</li>
          </ul>
        </Link>
      </div>

      <div className="mt-8">
        <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-3xl bg-muted" />}>
          <EasyPackList searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
