/**
 * 내 메뉴 · 저장 구성 이어서 수정 · 최근 확인 (렌더링 + 클릭)
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetStores } from "@/test/stores";
import { mockCatalogRepository } from "@/lib/api/mock-repository";
import { useCartStore } from "@/stores/cart-store";
import { RECENT_LIMIT, useSavedStore, type SavedComposition } from "@/stores/saved-store";
import { MenuBuilder } from "@/components/builder/menu-builder";
import { TrackRecentView } from "@/components/guide/track-recent-view";
import { MyMenus, type MyMenusTab } from "./my-menus";

beforeEach(resetStores);
afterEach(cleanup);

/** 삼겹살 김치찌개와 같은 구성: 1인분 3,452.5 → 3,453원 */
const porkBellyStew = (over: Partial<SavedComposition> = {}): SavedComposition => ({
  id: "c-1",
  name: "삼겹살 김치찌개",
  basePackId: "bp-kimchi-stew",
  basePackName: "김치찌개 기본 팩",
  ingredients: [
    { ingredientId: "ing-pork-belly", quantity: 80, unit: "g", role: "MAIN_ADDON" },
    { ingredientId: "ing-tofu", quantity: 60, unit: "g", role: "SUB_ADDON" },
    { ingredientId: "ing-green-onion", quantity: 15, unit: "g", role: "GARNISH" },
  ],
  costPerServing: 3453,
  matchedMenuSlug: "pork-belly-kimchi-stew",
  savedAt: "2026-12-12T05:00:00.000Z",
  ...over,
});

async function renderMyMenus(tab: MyMenusTab) {
  const [menus, builder] = await Promise.all([mockCatalogRepository.listMenus(), mockCatalogRepository.getBuilderData()]);
  render(<MyMenus menus={menus} builder={builder} initialTab={tab} />);
}

describe("내 메뉴", () => {
  it("저장한 메뉴: 목록 · 저장 시각(한국 시간) · 해제", async () => {
    const user = userEvent.setup();
    useSavedStore.setState({
      savedMenus: [{ slug: "pork-belly-kimchi-stew", name: "삼겹살 김치찌개", savedAt: "2026-12-12T05:07:00.000Z" }],
    });
    await renderMyMenus("saved");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("삼겹살 김치찌개")).toBeTruthy();
    expect(within(panel).getByText("12월 12일 14:07 저장")).toBeTruthy();
    expect(within(panel).getByText("3,453원")).toBeTruthy();
    expect(screen.getByRole("tab", { name: /저장한 메뉴 1/ }).getAttribute("aria-selected")).toBe("true");

    await user.click(within(panel).getByRole("button", { name: "삼겹살 김치찌개 저장 해제" }));
    expect(screen.getByText("저장한 메뉴가 없습니다")).toBeTruthy();
    expect(useSavedStore.getState().savedMenus).toHaveLength(0);
  });

  it("직접 구성: 현재 공급가로 다시 계산하고 저장 당시와 차이를 보여준다", async () => {
    useSavedStore.setState({ savedCompositions: [porkBellyStew({ costPerServing: 3300 })] });
    await renderMyMenus("custom");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("3,453원")).toBeTruthy();
    expect(within(panel).getByText(/저장 당시 3,300원 → 현재 공급가 기준 \+153원/)).toBeTruthy();
    expect(within(panel).getByText(/등록 메뉴 ‘삼겹살 김치찌개’와 같은 구성/)).toBeTruthy();
    expect(within(panel).getByRole("link", { name: /이어서 수정/ }).getAttribute("href")).toBe("/addon-plus?composition=c-1");
  });

  it("직접 구성: 원가가 같으면 차이 문구 없음, 등록 메뉴와 다르면 ‘새 구성 · 검증 전’", async () => {
    useSavedStore.setState({ savedCompositions: [porkBellyStew({ matchedMenuSlug: null, name: "삼겹살 김치찌개 (내 구성)" })] });
    await renderMyMenus("custom");
    expect(screen.queryByText(/저장 당시/)).toBeNull();
    expect(screen.getByText(/새 구성 · 검증 전/)).toBeTruthy();
  });

  it("직접 구성 삭제는 확인 후에만", async () => {
    const user = userEvent.setup();
    useSavedStore.setState({ savedCompositions: [porkBellyStew()] });
    await renderMyMenus("custom");
    await user.click(screen.getByRole("button", { name: "삼겹살 김치찌개 삭제" }));
    await user.click(screen.getByRole("button", { name: "취소" }));
    expect(useSavedStore.getState().savedCompositions).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "삼겹살 김치찌개 삭제" }));
    await user.click(screen.getByRole("button", { name: "삭제" }));
    expect(useSavedStore.getState().savedCompositions).toHaveLength(0);
    expect(screen.getByText("직접 구성한 메뉴가 없습니다")).toBeTruthy();
  });

  it("직접 구성 → 장바구니 담기 (메뉴 도입 구역)", async () => {
    const user = userEvent.setup();
    useSavedStore.setState({ savedCompositions: [porkBellyStew()] });
    await renderMyMenus("custom");
    await user.click(screen.getByRole("button", { name: "장바구니 담기" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "장바구니에 담기" }));
    expect(useCartStore.getState().lines.map((l) => [l.section, l.name, l.quantity])).toEqual([
      ["menu", "김치찌개 기본 팩", 10],
      ["menu", "삼겹살", 2],
    ]);
  });

  it("탭 전환 · 도입 메뉴는 주문 연동 전이라 비어 있음을 그대로 안내", async () => {
    const user = userEvent.setup();
    await renderMyMenus("saved");
    await user.click(screen.getByRole("tab", { name: "도입 메뉴" }));
    expect(screen.getByText("아직 도입한 메뉴가 없습니다")).toBeTruthy();
    expect(screen.getByText(/결제·주문 기능이 연결되면/)).toBeTruthy();
    expect(window.location.search).toBe("?tab=ordered");
  });
});

describe("최근 확인", () => {
  it("가이드를 열면 기록 · 같은 메뉴는 맨 앞으로 · 최대 개수 유지", async () => {
    const { rerender } = render(<TrackRecentView slug="pork-belly-kimchi-stew" />);
    rerender(<TrackRecentView slug="pork-neck-kimchi-stew" />);
    rerender(<TrackRecentView slug="pork-belly-kimchi-stew" />);
    expect(useSavedStore.getState().recentViews.map((r) => r.slug)).toEqual(["pork-belly-kimchi-stew", "pork-neck-kimchi-stew"]);

    for (let i = 0; i < 15; i++) act(() => useSavedStore.getState().recordView(`m-${i}`));
    expect(useSavedStore.getState().recentViews).toHaveLength(RECENT_LIMIT);
    expect(useSavedStore.getState().recentViews[0].slug).toBe("m-14");
  });

  it("최근 확인 탭 · 기록 지우기", async () => {
    const user = userEvent.setup();
    act(() => useSavedStore.getState().recordView("microwave-tteokbokki"));
    await renderMyMenus("recent");
    expect(screen.getByText("전자레인지 국물떡볶이")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "기록 지우기" }));
    expect(screen.getByText("최근 확인한 메뉴가 없습니다")).toBeTruthy();
  });
});

describe("저장 구성 이어서 수정 (메뉴 만들기)", () => {
  async function renderBuilder(initialComposition?: { id: string; ingredients: SavedComposition["ingredients"] }) {
    const data = await mockCatalogRepository.getBuilderData();
    render(<MenuBuilder data={data} initialPackId="bp-kimchi-stew" initialComposition={initialComposition} />);
  }

  it("저장한 구성으로 시작 → 바꾸면 ‘변경 사항 저장’ → 같은 항목을 덮어쓴다", async () => {
    const user = userEvent.setup();
    const saved = porkBellyStew();
    useSavedStore.setState({ savedCompositions: [saved] });
    await renderBuilder({ id: saved.id, ingredients: saved.ingredients });

    expect(screen.getByRole("radio", { name: /삼겹살/ })).toHaveProperty("checked", true);
    expect(screen.getByRole("button", { name: "저장됨" })).toBeTruthy(); // 불러온 그대로

    await user.click(screen.getByRole("button", { name: "삼겹살 늘리기" })); // 80 → 90g
    await user.click(screen.getByRole("button", { name: "변경 사항 저장" }));

    const list = useSavedStore.getState().savedCompositions;
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe("c-1");
    expect(list[0].ingredients.find((i) => i.ingredientId === "ing-pork-belly")?.quantity).toBe(90);
    expect(list[0].costPerServing).toBe(3593); // 3,452.5 + 10g × 14원 = 3,592.5 → 3,593
    expect(list[0].matchedMenuSlug).toBeNull(); // 등록 메뉴와 달라짐
  });

  it("새 구성: 한 번 저장한 뒤 다시 바꿔 저장해도 항목이 늘지 않는다", async () => {
    const user = userEvent.setup();
    await renderBuilder();
    await user.click(screen.getByRole("radio", { name: /목살/ }));
    await user.click(screen.getByRole("button", { name: "구성 저장" }));
    await user.click(screen.getByRole("button", { name: "목살 늘리기" }));
    await user.click(screen.getByRole("button", { name: "변경 사항 저장" }));
    expect(useSavedStore.getState().savedCompositions).toHaveLength(1);
  });
});
