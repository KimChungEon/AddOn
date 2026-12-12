import { accountApi } from "@/lib/api";
import { CartView } from "@/components/cart/cart-view";
import { SampleNotice } from "@/components/common/sample-notice";

export const metadata = { title: "장바구니" };

export default async function CartPage() {
  const { data: account, source } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-6 md:px-8 md:pt-10 lg:pb-0">
      <h1 className="text-[24px] font-bold text-foreground md:text-[30px]">장바구니</h1>
      <p className="mb-6 mt-1 text-[14px] leading-relaxed text-muted-foreground md:text-[15px]">
        ADDON 통합 결제로 한 번에 주문하고, 협력업체별로 배송받습니다.
      </p>
      <CartView account={account} />
      <SampleNotice source={source} className="mt-10 border-t border-border/70 pt-6" />
    </main>
  );
}
