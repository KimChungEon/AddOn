import { accountApi } from "@/lib/api";
import { Hydrated } from "@/components/mypage/hydrated";
import { SubPageHeader, LocalOnlyNote } from "@/components/mypage/mypage-ui";
import { PaymentSettings } from "@/components/mypage/payment-settings";

export const metadata = { title: "결제 수단" };

export default async function PaymentsPage() {
  const { data } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="결제 수단" />
      <Hydrated>
        <PaymentSettings seed={data} />
      </Hydrated>
      <LocalOnlyNote className="mt-6" />
    </main>
  );
}
