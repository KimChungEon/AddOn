/**
 * 마이페이지 — 사업자 정보 · 배송지 · 결제 수단 · 설정 · 장바구니 연동
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetStores } from "@/test/stores";
import { mockAccountRepository } from "@/lib/api/account-mock-repository";
import type { AccountProfile } from "@/lib/api";
import { useAccountStore } from "@/stores/account-store";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { CartView } from "@/components/cart/cart-view";
import { AddressManager } from "./address-manager";
import { BusinessForm } from "./business-form";
import { MyPageHome } from "./mypage-home";
import { PaymentSettings } from "./payment-settings";
import { SettingsPanel } from "./settings-panel";

let seed: AccountProfile;
beforeEach(async () => {
  await resetStores();
  seed = await mockAccountRepository.getAccount();
});
afterEach(cleanup);

const stored = () => useAccountStore.getState().profile;

describe("사업자 정보", () => {
  it("필수값 · 사업자번호 검증번호 오류는 저장하지 않는다", async () => {
    const user = userEvent.setup();
    render(<BusinessForm seed={seed} />);
    const brn = screen.getByLabelText(/사업자등록번호/);
    expect((brn as HTMLInputElement).value).toBe("000-00-00000");

    await user.clear(screen.getByLabelText(/상호/));
    await user.clear(brn);
    await user.type(brn, "1234567890");
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(screen.getByText("상호를 입력해 주세요.")).toBeTruthy();
    expect(screen.getByText("사업자등록번호 10자리를 다시 확인해 주세요.")).toBeTruthy();
    expect(stored()).toBeNull();
  });

  it("올바르면 숫자만 저장하고 하이픈 형식으로 보여준다 · 인증 상태는 그대로 ‘인증 전’", async () => {
    const user = userEvent.setup();
    render(<BusinessForm seed={seed} />);
    const brn = screen.getByLabelText(/사업자등록번호/);
    await user.clear(brn);
    await user.type(brn, "1234567891");
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(screen.getByRole("status").textContent).toBe("저장했습니다");
    expect(stored()?.business.businessNumber).toBe("1234567891");
    expect(stored()?.business.verification).toBe("NONE");
    expect((brn as HTMLInputElement).value).toBe("123-45-67891");
    expect(screen.getByText("사업자 인증 전")).toBeTruthy();
  });
});

describe("배송지 관리", () => {
  it("추가(검증) → 기본으로 설정 → 삭제하면 기본 배송지가 넘어간다", async () => {
    const user = userEvent.setup();
    render(<AddressManager seed={seed} />);
    await user.click(screen.getByRole("button", { name: "배송지 추가" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/배송지 이름/), "2호점");
    await user.type(within(dialog).getByLabelText(/받는 분/), "샘플 점장");
    await user.type(within(dialog).getByLabelText(/연락처/), "010-12");
    await user.click(within(dialog).getByRole("button", { name: "추가" }));
    expect(within(dialog).getByText("연락처를 확인해 주세요.")).toBeTruthy();
    expect(within(dialog).getByText("주소를 입력해 주세요.")).toBeTruthy();

    await user.type(within(dialog).getByLabelText(/연락처/), "34-5678");
    await user.type(within(dialog).getByLabelText(/^주소/), "서울 마포구 (샘플 주소)");
    await user.click(within(dialog).getByLabelText("기본 배송지로 설정"));
    await user.click(within(dialog).getByRole("button", { name: "추가" }));

    const p = stored()!;
    expect(p.addresses.map((a) => a.label)).toEqual(["매장", "창고", "2호점"]);
    expect(p.addresses.find((a) => a.id === p.defaultAddressId)?.label).toBe("2호점");

    await user.click(screen.getByRole("button", { name: "2호점 삭제" }));
    await user.click(screen.getByRole("button", { name: "삭제" }));
    expect(stored()!.addresses).toHaveLength(2);
    expect(stored()!.defaultAddressId).toBe("addr-store"); // 남은 첫 배송지가 기본
  });

  it("배송지가 하나뿐이면 삭제할 수 없다", async () => {
    useAccountStore.setState({ profile: { ...seed, addresses: [seed.addresses[0]] } });
    render(<AddressManager seed={seed} />);
    expect(screen.getByRole("button", { name: "매장 삭제" })).toHaveProperty("disabled", true);
  });
});

describe("결제 수단 · 장바구니 연동", () => {
  it("기본 결제 수단과 기본 배송지가 장바구니에 먼저 선택된다", async () => {
    const user = userEvent.setup();
    render(<PaymentSettings seed={seed} />);
    await user.click(screen.getByRole("radio", { name: /계좌 이체/ }));
    expect(stored()?.paymentPreference).toBe("transfer");
    act(() => useAccountStore.setState({ profile: { ...stored()!, defaultAddressId: "addr-storage" } }));
    cleanup();

    act(() =>
      useCartStore.getState().add([
        { section: "grocery", productType: "INGREDIENT", productId: "ing-onion", name: "양파", spec: "1kg", supplierId: "sup-pureun", supplierName: "푸른들청과", unitPrice: 1800, quantity: 1, menuNames: [] },
      ]),
    );
    render(<CartView account={seed} />);
    expect(screen.getByRole("radio", { name: /계좌 이체/ }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("radio", { name: "창고" }).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText(/△△길/)).toBeTruthy();

    // 이번 주문에서만 바꾸기 — 기본값은 그대로
    await user.click(screen.getByRole("radio", { name: "매장" }));
    expect(screen.getByText(/○○로/)).toBeTruthy();
    expect(stored()?.defaultAddressId).toBe("addr-storage");
  });

  it("카드 번호 입력란은 없다", () => {
    render(<PaymentSettings seed={seed} />);
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
    expect(screen.getByText(/카드 번호나 계좌 정보를 입력받지 않습니다/)).toBeTruthy();
  });
});

describe("설정 · 마이페이지 홈", () => {
  it("알림 토글 저장, 데이터 초기화는 확인 후 모두 비운다", async () => {
    const user = userEvent.setup();
    act(() => {
      useSavedStore.getState().toggleMenu({ slug: "pork-belly-kimchi-stew", name: "삼겹살 김치찌개" });
      useCartStore.getState().add([
        { section: "grocery", productType: "INGREDIENT", productId: "ing-onion", name: "양파", spec: "1kg", supplierId: "s", supplierName: "s", unitPrice: 1800, quantity: 1, menuNames: [] },
      ]);
    });
    render(<SettingsPanel seed={seed} />);
    const sw = screen.getByRole("switch", { name: /새 메뉴 소식/ });
    expect(sw.getAttribute("aria-checked")).toBe("false");
    await user.click(sw);
    expect(stored()?.notifications.newMenus).toBe(true);

    await user.click(screen.getByRole("button", { name: "이 기기 데이터 초기화" }));
    await user.click(screen.getByRole("button", { name: "초기화" }));
    expect(useCartStore.getState().lines).toHaveLength(0);
    expect(useSavedStore.getState().savedMenus).toHaveLength(0);
    expect(stored()).toBeNull();
    expect(screen.getByRole("switch", { name: /새 메뉴 소식/ }).getAttribute("aria-checked")).toBe("false");
  });

  it("홈: 수정한 매장명 · 결제 수단 · 활동 수를 반영", () => {
    act(() => {
      useAccountStore.setState({ profile: { ...seed, store: { ...seed.store, name: "온기 식당" }, paymentPreference: "invoice" } });
      useSavedStore.getState().toggleMenu({ slug: "pork-belly-kimchi-stew", name: "삼겹살 김치찌개" });
    });
    render(<MyPageHome seed={seed} />);
    expect(screen.getAllByText("온기 식당").length).toBeGreaterThan(0);
    expect(screen.getByText("세금계산서 후불")).toBeTruthy();
    expect(screen.getByText("주문 연동 전")).toBeTruthy();
    expect(within(screen.getByRole("navigation", { name: "내 활동" })).getByRole("link", { name: /1\s*저장 메뉴/ })).toBeTruthy();
  });
});
