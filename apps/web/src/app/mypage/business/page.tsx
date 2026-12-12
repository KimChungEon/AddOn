import { accountApi } from "@/lib/api";
import { Hydrated } from "@/components/mypage/hydrated";
import { SubPageHeader, LocalOnlyNote } from "@/components/mypage/mypage-ui";
import { BusinessForm } from "@/components/mypage/business-form";

export const metadata = { title: "사업자 정보" };

export default async function BusinessPage() {
  const { data } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="사업자 정보" description="세금계산서 발행과 사업자 인증에 쓰이는 정보입니다." />
      <Hydrated>
        <BusinessForm seed={data} />
      </Hydrated>
      <LocalOnlyNote className="mt-6" />
    </main>
  );
}
