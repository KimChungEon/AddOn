import { accountApi } from "@/lib/api";
import { Hydrated } from "@/components/mypage/hydrated";
import { SubPageHeader, LocalOnlyNote } from "@/components/mypage/mypage-ui";
import { AddressManager } from "@/components/mypage/address-manager";

export const metadata = { title: "배송지 관리" };

export default async function AddressesPage() {
  const { data } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="배송지 관리" description="협력업체 배송을 받을 곳을 관리합니다. 장바구니에서는 기본 배송지가 먼저 선택됩니다." />
      <Hydrated>
        <AddressManager seed={data} />
      </Hydrated>
      <LocalOnlyNote className="mt-6" />
    </main>
  );
}
