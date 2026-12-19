import Link from "next/link";

/** 딥 그린 강조 카드 — AI 가격 분석 요약 (레퍼런스의 검정 카드 자리) */
export function AiPriceCard({ count, areaName }: { count: number; areaName: string | null }) {
  return (
    <section aria-labelledby="ai-price" className="flex items-center justify-between gap-4 rounded-app-card bg-app-deep py-6 pl-5 pr-4 text-white">
      <div className="min-w-0">
        <p className="text-[14px] font-semibold text-white/70">AI 가격 분석{areaName ? ` · ${areaName}` : ""}</p>
        <h2 id="ai-price" className="mt-1.5 text-[22px] font-bold leading-tight tracking-[-0.02em]">
          내 상권 추천 메뉴 <span className="tabular">{count}</span>건
        </h2>
        <p className="mt-1.5 text-[14px] text-white/75">원가율 35% 이하 예상</p>
      </div>
      <Link
        href="/analysis"
        aria-label="AI 가격 분석 확인"
        className="shrink-0 rounded-app-inner bg-white px-[18px] py-3 text-[15px] font-bold text-app-ink transition-colors hover:bg-app-tile"
      >
        확인
      </Link>
    </section>
  );
}
