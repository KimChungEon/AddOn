import { Suspense } from "react";
import { catalogApi } from "@/lib/api";
import { SampleNotice } from "@/components/common/sample-notice";
import { MyMenus } from "@/components/my-menus/my-menus";
import { MY_MENUS_TABS, type MyMenusTab } from "@/components/my-menus/my-menus-tabs";

export const metadata = { title: "내 메뉴" };

export default function MyMenusPage({ searchParams }: PageProps<"/my-menus">) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8 md:pt-10">
      <h1 className="text-[24px] font-bold text-foreground md:text-[30px]">내 메뉴</h1>
      <p className="mb-5 mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        저장한 메뉴와 직접 구성한 메뉴의 원가를 한곳에서 확인하세요.
      </p>
      <Suspense fallback={<div aria-hidden className="h-96 animate-pulse rounded-3xl bg-muted" />}>
        <MyMenusLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MyMenusLoader({ searchParams }: { searchParams: PageProps<"/my-menus">["searchParams"] }) {
  const raw = (await searchParams).tab;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const tab: MyMenusTab = MY_MENUS_TABS.find((t) => t.value === value)?.value ?? "saved";
  // 현재: 저장 목록은 브라우저에 있고, 메뉴·원가 정보는 카탈로그에서 받아 화면에서 합친다.
  // 계정·서버 저장이 생기면 저장 목록 API 가 메뉴 요약을 함께 돌려주도록 바꾼다.
  const [menus, builder] = await Promise.all([catalogApi.listMenus(), catalogApi.getBuilderData()]);
  return (
    <>
      <MyMenus key={tab} menus={menus.data} builder={builder.data} initialTab={tab} />
      <p className="mt-6 text-[12px] text-muted-foreground">저장 기록은 현재 이 기기의 브라우저에만 보관됩니다. 로그인 연동 후 계정에 저장됩니다.</p>
      <SampleNotice source={menus.source} className="mt-6 border-t border-border/70 pt-6" />
    </>
  );
}
