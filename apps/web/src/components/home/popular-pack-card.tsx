import Link from "next/link";
import type { BasePackWithMenus } from "@/lib/api";
import { TEMP_PACK_IMAGES } from "@/lib/home";
import { HomeSection } from "./home-section";
import { TempPhoto } from "./temp-photo";

const num = (n: number) => Math.round(n).toLocaleString("ko-KR");

/** 숫자는 크고 굵게, 단위는 작고 회색으로 */
function Figure({ value, unit }: { value: string | number; unit: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span className="tabular text-[15px] font-bold text-app-ink">{value}</span>
      <span className="text-[12px] font-medium text-app-unit">{unit}</span>
    </span>
  );
}

/** 인기 기본 팩 — 팩 하나 → 재료 한 가지씩 더한 파생 메뉴 (회색 서브 타일) */
export function PopularPackCard({ featured }: { featured: BasePackWithMenus }) {
  const { pack, menus } = featured;
  return (
    <HomeSection id="popular-pack" title="인기 기본 팩" link={{ href: `/packs/${pack.slug}`, label: "팩 상세" }}>
      <Link href={`/packs/${pack.slug}`} className="flex items-center gap-3.5">
        <TempPhoto src={TEMP_PACK_IMAGES[pack.slug]} name={pack.name} size={72} />
        <span className="min-w-0">
          <span className="block text-[16px] font-bold text-app-ink">{pack.name}</span>
          <span className="tabular mt-1 block text-[13px] text-app-sub">
            {pack.netWeightG}g · {pack.servingsPerPack}인분 · 공급가 {num(pack.supplyPrice)}원
          </span>
          <span className="mt-0.5 block text-[13px] text-app-sub">재료 한 가지를 더해 {menus.length}가지 메뉴로</span>
        </span>
      </Link>

      <ul aria-label={`${pack.name}로 만드는 메뉴`} className="mt-4 grid grid-cols-2 gap-2.5">
        {menus.map((m) => (
          <li key={m.id}>
            <Link href={`/menus/${m.slug}`} className="block h-full rounded-app-inner bg-app-bg px-3.5 pb-3 pt-3 transition-colors hover:bg-app-tile">
              <span className="block text-[12px] font-medium text-app-sub">+ {m.mainAddons.join(", ")}</span>
              <span className="mt-1 block text-[15px] font-bold leading-snug text-app-ink">{m.name}</span>
              <span className="mt-2 flex items-baseline gap-1.5">
                <Figure value={num(m.estimatedCost)} unit="원" />
                <span aria-hidden className="text-[12px] text-app-unit">·</span>
                <Figure value={m.cookMinutes} unit="분" />
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href={`/addon-plus?pack=${pack.slug}`}
            className="flex h-full flex-col justify-between rounded-app-inner bg-app-bg px-3.5 pb-3 pt-3 transition-colors hover:bg-app-tile"
          >
            <span className="block text-[12px] font-medium text-app-sub">+ 원하는 재료</span>
            <span className="mt-1 block text-[15px] font-bold leading-snug text-app-deep">직접 구성하기 →</span>
          </Link>
        </li>
      </ul>
      <p className="mt-3 text-[12px] text-app-sub">1인분 예상 원가 · 조리 시간</p>
    </HomeSection>
  );
}
