import { beforeEach, describe, expect, it } from "vitest";
import { summarizeCart } from "./cart";
import { useCartStore, type CartLineInput } from "@/stores/cart-store";

const pack: CartLineInput = {
  section: "menu", productType: "PACK", productId: "bp-kimchi-stew", name: "김치찌개 기본 팩", spec: "600g · 2인분",
  supplierId: "sup-gaon", supplierName: "가온식품", unitPrice: 4200, quantity: 10, menuNames: ["삼겹살 김치찌개"],
};
const pork: CartLineInput = {
  section: "menu", productType: "INGREDIENT", productId: "ing-pork-belly", name: "삼겹살", spec: "1kg",
  supplierId: "sup-onsaemi", supplierName: "온새미미트", unitPrice: 14000, quantity: 2, menuNames: ["삼겹살 김치찌개"],
};
const onion: CartLineInput = {
  section: "grocery", productType: "INGREDIENT", productId: "ing-onion", name: "양파", spec: "1kg",
  supplierId: "sup-pureun", supplierName: "푸른들청과", unitPrice: 1800, quantity: 3, menuNames: [],
};

beforeEach(() => useCartStore.setState({ lines: [] }));

describe("장바구니 스토어", () => {
  it("같은 상품은 수량을 합치고 메뉴 이름을 모은다", () => {
    const { add } = useCartStore.getState();
    add([pack, pork]);
    add([{ ...pork, quantity: 1, menuNames: ["삼겹 두루치기"] }]);
    const lines = useCartStore.getState().lines;
    expect(lines).toHaveLength(2);
    const p = lines.find((l) => l.productId === "ing-pork-belly")!;
    expect(p.quantity).toBe(3);
    expect(p.menuNames).toEqual(["삼겹살 김치찌개", "삼겹 두루치기"]);
  });

  it("이미 담긴 상품은 처음 담은 가격을 유지한다 (가격 스냅샷)", () => {
    const { add } = useCartStore.getState();
    add([pork]);
    add([{ ...pork, unitPrice: 15000, quantity: 1 }]);
    expect(useCartStore.getState().lines[0].unitPrice).toBe(14000);
  });

  it("메뉴 도입 상품과 식자재는 같은 재료라도 별도 행", () => {
    const { add } = useCartStore.getState();
    add([{ ...onion, section: "menu" }, onion]);
    expect(useCartStore.getState().lines).toHaveLength(2);
  });

  it("수량은 1 미만으로 내려가지 않는다", () => {
    const { add, setQuantity } = useCartStore.getState();
    add([onion]);
    setQuantity(useCartStore.getState().lines[0].key, 0);
    expect(useCartStore.getState().lines[0].quantity).toBe(1);
  });
});

describe("장바구니 합계 · 협력업체별 배송비 (샘플 정책)", () => {
  it("구역별 소계, 업체별 배송비, 총액", () => {
    useCartStore.getState().add([pack, pork, onion]);
    const s = summarizeCart(useCartStore.getState().lines);
    expect(s.menuSubtotal).toBe(42000 + 28000);
    expect(s.grocerySubtotal).toBe(5400);
    expect(s.groups).toHaveLength(3);
    // 가온 42,000 / 온새미 28,000 / 푸른들 5,400 → 모두 5만원 미만 → 3,000 × 3
    expect(s.shippingTotal).toBe(9000);
    expect(s.total).toBe(70000 + 5400 + 9000);
  });

  it("업체별 50,000원 이상이면 해당 업체 배송비 무료", () => {
    useCartStore.getState().add([{ ...pack, quantity: 12 }]); // 50,400원
    const s = summarizeCart(useCartStore.getState().lines);
    expect(s.groups[0].shippingFee).toBe(0);
    expect(s.total).toBe(50400);
  });
});
