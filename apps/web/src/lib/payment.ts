import type { PaymentPreference } from "@/lib/api";

/** 결제 수단 (서버·클라이언트 공용, 아이콘은 화면에서 매핑) */
export const PAYMENT_METHODS: { value: PaymentPreference; label: string; desc: string }[] = [
  { value: "card", label: "카드 결제", desc: "법인·개인 카드" },
  { value: "transfer", label: "계좌 이체", desc: "주문 후 입금 확인" },
  { value: "invoice", label: "세금계산서 후불", desc: "월말 정산 (심사 필요)" },
];

export const paymentLabel = (v: PaymentPreference) => PAYMENT_METHODS.find((m) => m.value === v)?.label ?? v;
