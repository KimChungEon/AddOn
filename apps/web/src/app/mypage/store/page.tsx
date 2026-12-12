import { accountApi } from "@/lib/api";
import { Hydrated } from "@/components/mypage/hydrated";
import { SubPageHeader, LocalOnlyNote } from "@/components/mypage/mypage-ui";
import { StoreForm } from "@/components/mypage/store-form";

export const metadata = { title: "매장 정보" };

export default async function StorePage() {
  const { data } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="매장 정보" description="매장의 기본 정보입니다." />
      <Hydrated>
        <StoreForm seed={data} />
      </Hydrated>
      <LocalOnlyNote className="mt-6" />
    </main>
  );
}
