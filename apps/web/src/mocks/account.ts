/**
 * 계정 샘플 데이터 — 실제 사업자·개인 정보가 아님을 알 수 있도록 자리표시 값만 사용한다.
 * (사업자번호 000-00-00000, 전화 010-0000-0000, example.com 메일, "샘플 주소")
 */
import type { AccountProfile } from "@/lib/api/types";
import { sampleStore } from "./market";

export const sampleAccount: AccountProfile = {
  business: {
    companyName: "샘플 매장",
    ownerName: "샘플 대표",
    businessNumber: "0000000000",
    businessType: "음식점업",
    businessItem: "한식 일반 음식점",
    taxEmail: "owner@example.com",
    verification: "NONE",
  },
  store: {
    name: sampleStore.name,
    category: sampleStore.category,
    phone: "02-000-0000",
    address: "서울 마포구 ○○로 00, 1층 (샘플 주소)",
    seats: sampleStore.seats,
    openHours: "11:00 – 21:00 (브레이크 15:00 – 17:00)",
  },
  addresses: [
    {
      id: "addr-store",
      label: "매장",
      recipient: "샘플 대표",
      phone: "010-0000-0000",
      address: "서울 마포구 ○○로 00 (샘플 주소)",
      detail: "1층 주방 뒷문",
      note: "영업 전 오전 10시 이전 납품 희망",
    },
    {
      id: "addr-storage",
      label: "창고",
      recipient: "샘플 대표",
      phone: "010-0000-0000",
      address: "서울 마포구 △△길 00 (샘플 주소)",
      detail: "지하 1층",
      note: "",
    },
  ],
  defaultAddressId: "addr-store",
  paymentPreference: "card",
  notifications: { orderUpdates: true, priceChanges: true, newMenus: false, marketing: false },
};
