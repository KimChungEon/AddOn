import { Suspense } from "react";
import { MenuExplorer } from "@/components/explore/menu-explorer";

export const metadata = { title: "메뉴 탐색" };

export default function MenusPage({ searchParams }: PageProps<"/menus">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-6 md:px-8 md:pt-10">
      <h1 className="text-[24px] font-bold text-foreground md:text-[30px]">메뉴 탐색</h1>
      <p className="mb-5 mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        기본 팩으로 만들 수 있는 완성 메뉴를 둘러보세요.
      </p>
      {/* searchParams(런타임 데이터)를 읽는 부분만 Suspense 로 스트리밍 */}
      <Suspense fallback={<ExplorerSkeleton />}>
        <MenuExplorer searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function ExplorerSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="h-12 rounded-2xl bg-muted md:max-w-xl" />
      <div className="mt-5 h-12 rounded-2xl bg-muted" />
      <div className="mt-8 grid gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[116px] rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
