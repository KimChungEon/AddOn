import Link from "next/link";
import { VERIFICATION_LABEL } from "@addon/domain";
import type { MenuSummary } from "@/lib/api";
import { TEMP_MENU_IMAGES } from "@/lib/home";
import { compositionText } from "@/components/menu/menu-card";
import { cn } from "@/lib/utils";
import { HomeSection } from "./home-section";
import { TempPhoto } from "./temp-photo";

/** 인기 메뉴 — 작은 썸네일 + 메뉴명 + 예상 원가 · 조리 시간 · ADDON 검증 */
export function PopularMenuList({ menus }: { menus: MenuSummary[] }) {
  return (
    <HomeSection id="popular" title="인기 메뉴" link={{ href: "/menus", label: "전체" }}>
      <ul className="-my-3 divide-y divide-app-line">
        {menus.map((m) => (
          <li key={m.id}>
            <Link href={`/menus/${m.slug}`} className="group flex items-center gap-3.5 py-3">
              <TempPhoto src={m.imageUrl ?? TEMP_MENU_IMAGES[m.slug]} temporary={!m.imageUrl} name={m.name} size={64} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-bold text-app-ink group-hover:underline group-hover:underline-offset-4">
                  {m.name}
                </span>
                <span className="mt-0.5 block truncate text-[13px] text-app-sub">{compositionText(m)}</span>
                <span className="tabular mt-1 block text-[13px] text-app-sub">
                  예상 원가 <b className="font-bold text-app-ink">{Math.round(m.estimatedCost).toLocaleString("ko-KR")}원</b>
                  {" · "}
                  {m.cookMinutes}분{" · "}
                  <span className={cn("font-semibold", m.verification === "VERIFIED" ? "text-app-deep" : "text-app-sub")}>
                    {VERIFICATION_LABEL[m.verification]}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
