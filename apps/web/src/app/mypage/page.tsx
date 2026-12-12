import { accountApi } from "@/lib/api";
import { SampleNotice } from "@/components/common/sample-notice";
import { MyPageHome } from "@/components/mypage/mypage-home";

export const metadata = { title: "마이페이지" };

export default async function MyPage() {
  const { data, source } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-6xl px-5 pb-12 pt-6 md:px-8 md:pt-10">
      <h1 className="mb-5 text-[24px] font-bold text-foreground md:text-[30px]">마이페이지</h1>
      <MyPageHome seed={data} />
      <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
    </main>
  );
}
