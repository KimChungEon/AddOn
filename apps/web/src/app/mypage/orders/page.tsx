import { SubPageHeader } from "@/components/mypage/mypage-ui";
import { OrdersEmpty } from "@/components/mypage/orders-empty";

export const metadata = { title: "주문 내역" };

export default function OrdersPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="주문 내역" />
      <OrdersEmpty />
    </main>
  );
}
