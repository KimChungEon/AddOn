/**
 * 담기 → 장바구니 → 결제 안내 흐름 (렌더링 + 클릭)
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetStores } from "@/test/stores";
import { mockCatalogRepository } from "@/lib/api/mock-repository";
import { mockAccountRepository } from "@/lib/api/account-mock-repository";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { GroceryList } from "@/components/grocery/grocery-list";
import { GuideActions } from "@/components/guide/guide-actions";
import { CartView } from "./cart-view";

beforeEach(resetStores);
afterEach(cleanup);

async function renderGuideActions(slug = "pork-belly-kimchi-stew") {
  const detail = (await mockCatalogRepository.getMenuDetail(slug))!;
  render(
    <GuideActions
      slug={detail.menu.slug}
      menuName={detail.menu.name}
      pack={detail.pack}
      basePackQuantity={detail.menu.basePackQuantity}
      ingredients={detail.menu.ingredients}
      ingredientInfo={detail.lines.map((l) => l.ingredient)}
      suppliers={detail.suppliers}
    />,
  );
}

describe("완성 가이드 → 메뉴 저장 · 도입 상품 담기", () => {
  it("메뉴 저장 토글", async () => {
    const user = userEvent.setup();
    await renderGuideActions();
    await user.click(screen.getByRole("button", { name: "메뉴 저장" }));
    expect(useSavedStore.getState().savedMenus.map((m) => m.slug)).toEqual(["pork-belly-kimchi-stew"]);
    expect(screen.getByRole("button", { name: "저장됨" }).getAttribute("aria-pressed")).toBe("true");
    await user.click(screen.getByRole("button", { name: "저장됨" }));
    expect(useSavedStore.getState().savedMenus).toHaveLength(0);
  });

  it("20인분: 기본 팩 10팩 + 삼겹살 1kg×2만 담고, 두부·대파는 별도 안내", async () => {
    const user = userEvent.setup();
    await renderGuideActions();
    await user.click(screen.getByRole("button", { name: "도입 상품 담기" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("10팩")).toBeTruthy();
    expect(within(dialog).getByText("× 2")).toBeTruthy();
    expect(within(dialog).getByText(/필요 1.6kg/)).toBeTruthy();
    expect(within(dialog).getByText("식자재 구매에서 별도로 준비하세요")).toBeTruthy();
    expect(within(dialog).getByText("필요 1.2kg")).toBeTruthy(); // 두부 60g × 20
    expect(within(dialog).getByText("70,000원")).toBeTruthy(); // 42,000 + 28,000

    await user.click(within(dialog).getByRole("button", { name: "장바구니에 담기" }));
    expect(await screen.findByText("장바구니에 담았습니다")).toBeTruthy();

    const lines = useCartStore.getState().lines;
    expect(lines.map((l) => [l.section, l.name, l.quantity, l.unitPrice])).toEqual([
      ["menu", "김치찌개 기본 팩", 10, 4200],
      ["menu", "삼겹살", 2, 14000],
    ]);
    expect(lines.some((l) => l.name === "판두부" || l.name === "대파")).toBe(false);
  });

  it("인분 수를 바꾸면 발주량이 다시 계산된다", async () => {
    const user = userEvent.setup();
    await renderGuideActions();
    await user.click(screen.getByRole("button", { name: "도입 상품 담기" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "30인분" }));
    expect(within(dialog).getByText("15팩")).toBeTruthy();
    expect(within(dialog).getByText(/필요 2.4kg/)).toBeTruthy(); // → 1kg × 3
    expect(within(dialog).getByText("× 3")).toBeTruthy();
  });
});

describe("식자재 구매", () => {
  it("담기 → 수량 조절 → 1에서 줄이면 빠진다 (식자재 구역)", async () => {
    const user = userEvent.setup();
    const data = await mockCatalogRepository.listGroceries();
    render(<GroceryList items={data.filter((i) => i.category === "vegetable")} />);
    expect(screen.queryByText("대파")).toBeTruthy();
    expect(screen.queryByText("삼겹살")).toBeNull(); // 육류는 식자재 구매에 없음

    await user.click(screen.getByRole("button", { name: "양파 담기" }));
    await user.click(screen.getByRole("button", { name: "양파 늘리기" }));
    expect(useCartStore.getState().lines[0]).toMatchObject({ section: "grocery", name: "양파", quantity: 2, unitPrice: 1800 });
    expect(screen.getByText("장바구니 보기")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "양파 줄이기" }));
    await user.click(screen.getByRole("button", { name: "양파 빼기" }));
    expect(useCartStore.getState().lines).toHaveLength(0);
  });
});

describe("장바구니 · 통합 결제 UI", () => {
  async function renderCart() {
    const account = await mockAccountRepository.getAccount();
    render(<CartView account={account} />);
  }

  it("비어 있으면 안내", async () => {
    await renderCart();
    expect(screen.getByText("장바구니가 비어 있습니다")).toBeTruthy();
  });

  it("구역 분리 · 업체별 배송 · 총액, 결제는 안내만 하고 장바구니 유지", async () => {
    const user = userEvent.setup();
    act(() =>
      useCartStore.getState().add([
        { section: "menu", productType: "PACK", productId: "bp-kimchi-stew", name: "김치찌개 기본 팩", spec: "600g · 2인분", supplierId: "sup-gaon", supplierName: "가온식품", unitPrice: 4200, quantity: 10, menuNames: ["삼겹살 김치찌개"] },
        { section: "grocery", productType: "INGREDIENT", productId: "ing-onion", name: "양파", spec: "1kg", supplierId: "sup-pureun", supplierName: "푸른들청과", unitPrice: 1800, quantity: 3, menuNames: [] },
      ]),
    );
    await renderCart();

    const menuSection = screen.getByRole("region", { name: /메뉴 도입 상품/ });
    const grocerySection = screen.getByRole("region", { name: /식자재/ });
    expect(within(menuSection).getByText("김치찌개 기본 팩")).toBeTruthy();
    expect(within(menuSection).getByText("삼겹살 김치찌개용")).toBeTruthy();
    expect(within(grocerySection).getByText("양파")).toBeTruthy();
    expect(within(menuSection).queryByText("양파")).toBeNull();

    // 42,000 + 5,400 + 배송비 3,000 × 2곳 = 53,400
    expect(screen.getAllByText("53,400원").length).toBeGreaterThan(0);
    expect(screen.getByText(/협력업체 2곳/)).toBeTruthy();

    await user.click(within(grocerySection).getByRole("button", { name: "양파 늘리기" }));
    expect(screen.getAllByText("55,200원").length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole("button", { name: /결제하기/ })[0]);
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("결제 연동 준비 중입니다")).toBeTruthy();
    expect(within(dialog).getByText("실제 결제와 주문은 진행되지 않습니다.")).toBeTruthy();
    await user.click(within(dialog).getByRole("button", { name: "확인" }));
    expect(useCartStore.getState().lines).toHaveLength(2); // 장바구니 유지
  });
});
