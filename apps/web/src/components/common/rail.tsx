import { cn } from "@/lib/utils";

/**
 * 모바일: 가로 스크롤 레일 (화면 끝까지 블리드) / md 이상: 그리드
 */
export function Rail({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "scrollbar-none -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2",
        "md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** 레일 아이템 폭 (모바일 기준 약 72%) */
export const railItem = "w-[72%] max-w-[300px] shrink-0 snap-start md:w-auto md:max-w-none";
