"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import type { BuilderData } from "@/lib/api";
import { useSavedStore } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";
import { MenuBuilder } from "./menu-builder";

/**
 * 내 메뉴 → "이어서 수정". 저장 구성은 현재 브라우저에 있으므로 복원 후에 빌더를 시작한다.
 * (서버 저장으로 바뀌면 서버 컴포넌트에서 구성을 조회해 MenuBuilder 에 바로 넘기면 된다)
 */
export function CompositionBuilder({ data, compositionId }: { data: BuilderData; compositionId: string }) {
  const hydrated = useStoresHydrated();
  const composition = useSavedStore((s) => s.savedCompositions.find((c) => c.id === compositionId));

  if (!hydrated) return <div aria-hidden className="h-96 animate-pulse rounded-3xl bg-muted" />;

  const pack = composition && data.packs.find((p) => p.id === composition.basePackId);
  if (!composition || !pack) {
    return (
      <>
        <p role="alert" className="mb-5 flex items-start gap-1.5 rounded-2xl bg-brown-soft p-4 text-[13px] leading-relaxed text-brown">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            저장한 구성을 찾을 수 없습니다. 삭제되었거나 다른 기기에서 저장한 구성일 수 있습니다.{" "}
            <Link href="/my-menus?tab=custom" className="font-semibold underline underline-offset-2">
              내 메뉴로 돌아가기
            </Link>
          </span>
        </p>
        <MenuBuilder data={data} initialPackId={data.packs[0].id} />
      </>
    );
  }

  return (
    <>
      <p className="mb-5 flex items-start gap-1.5 rounded-2xl bg-olive-soft p-4 text-[13px] leading-relaxed text-olive">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          내 메뉴에 저장한 <strong className="font-semibold">‘{composition.name}’</strong> 구성을 수정하고 있습니다. 원가는 현재 공급가로 다시
          계산됩니다.
        </span>
      </p>
      <MenuBuilder
        key={composition.id}
        data={data}
        initialPackId={pack.id}
        initialComposition={{ id: composition.id, ingredients: composition.ingredients }}
      />
    </>
  );
}
