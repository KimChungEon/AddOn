/**
 * 홈 (레퍼런스 스타일) — 실제 데이터가 그대로 보이는지
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { mockAccountRepository } from "@/lib/api/account-mock-repository";
import { mockMarketRepository } from "@/lib/api/market-mock-repository";
import { mockCatalogRepository } from "@/lib/api/mock-repository";
import { recommendedWithinTarget } from "@/lib/home";
import { resetStores } from "@/test/stores";
import { useCartStore } from "@/stores/cart-store";
import { useSavedStore } from "@/stores/saved-store";
import { AiPriceCard } from "./ai-price-card";
import { PopularMenuList } from "./popular-menu-list";
import { PopularPackCard } from "./popular-pack-card";
import { StatTiles } from "./stat-tiles";
import { StoreBar } from "./store-bar";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

beforeEach(resetStores);
afterEach(cleanup);

describe("AI 가격 분석 카드", () => {
  it("추천 메뉴 중 기준 상권에서 원가율 35% 이하로 예상되는 메뉴만 센다", async () => {
    const [feed, ctx] = await Promise.all([mockCatalogRepository.getHomeFeed(), mockMarketRepository.getAnalysisContext()]);
    const picks = recommendedWithinTarget(feed, ctx);
    expect(picks.areaName).toBe(ctx.areas[0].name);
    expect(picks.menus.length).toBeGreaterThan(0);
    expect(picks.menus.length).toBeLessThanOrEqual(feed.recommended.length);
    expect(picks.menus.every((m) => m.costRate <= 0.35)).toBe(true);

    render(<AiPriceCard count={picks.menus.length} areaName={picks.areaName} />);
    expect(screen.getByRole("heading", { name: new RegExp(`내 상권 추천 메뉴\\s*${picks.menus.length}\\s*건`) })).toBeTruthy();
    expect(screen.getByText("원가율 35% 이하 예상")).toBeTruthy();
    expect(screen.getByRole("link", { name: "AI 가격 분석 확인" }).getAttribute("href")).toBe("/analysis");
  });

  it("경쟁 가격 데이터가 없는 추천 메뉴는 세지 않는다", async () => {
    const [feed, ctx] = await Promise.all([mockCatalogRepository.getHomeFeed(), mockMarketRepository.getAnalysisContext()]);
    expect(recommendedWithinTarget(feed, { ...ctx, competitors: {} }).menus).toHaveLength(0);
  });
});

describe("숫자 타일", () => {
  it("저장한 메뉴 · 장바구니는 저장된 실제 개수, 도입한 메뉴는 주문 기능 전이라 0", async () => {
    render(<StatTiles />);
    await act(async () => {
      useSavedStore.setState({
        savedMenus: [{ menuId: "a", slug: "a", name: "A", savedAt: "" }, { menuId: "b", slug: "b", name: "B", savedAt: "" }] as never,
      });
      useCartStore.setState({ lines: [{ key: "k" }] as never });
    });
    const tile = (label: string) => screen.getByText(label).closest("a")!;
    expect(within(tile("저장한 메뉴")).getByText("2")).toBeTruthy();
    expect(within(tile("도입한 메뉴")).getByText("0")).toBeTruthy();
    expect(within(tile("장바구니")).getByText("1")).toBeTruthy();
    expect(tile("도입한 메뉴").getAttribute("href")).toBe("/my-menus?tab=ordered");
  });
});

describe("매장 줄", () => {
  it("사장님 이름과 매장 선택(매장 1곳 + 매장 정보 관리)", async () => {
    const account = await mockAccountRepository.getAccount();
    render(<StoreBar seed={account} />);
    expect(screen.getByText(`${account.business.ownerName}님`)).toBeTruthy();
    const select = screen.getByRole("combobox", { name: "AI 가격 분석 기준 매장" });
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).toEqual([account.store.name, "매장 정보 관리"]);
    fireEvent.change(select, { target: { value: "manage" } });
    expect(push).toHaveBeenCalledWith("/mypage/store");
  });
});

describe("인기 기본 팩 · 인기 메뉴", () => {
  it("팩 하나 아래 파생 메뉴 타일마다 예상 원가와 조리 시간, 사진은 임시 이미지로 표시", async () => {
    const feed = await mockCatalogRepository.getHomeFeed();
    render(<PopularPackCard featured={feed.featured!} />);
    const tiles = within(screen.getByRole("list", { name: "김치찌개 기본 팩로 만드는 메뉴" })).getAllByRole("listitem");
    expect(tiles.map((t) => t.textContent)).toEqual([
      expect.stringMatching(/\+ 삼겹살.*삼겹살 김치찌개.*3,453원.*12분/),
      expect.stringMatching(/\+ 목살.*목살 김치찌개.*3,548원.*12분/),
      expect.stringMatching(/\+ 꽁치.*꽁치 김치찌개.*3,807원.*11분/),
      expect.stringMatching(/직접 구성하기/),
    ]);
    expect(screen.getByRole("img", { name: "김치찌개 기본 팩 (임시 이미지)" })).toBeTruthy();
  });

  it("인기 메뉴는 예상 원가 · 조리 시간 · 검증 여부", async () => {
    const feed = await mockCatalogRepository.getHomeFeed();
    render(<PopularMenuList menus={feed.popular} />);
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(feed.popular.length);
    expect(rows[0].textContent).toMatch(/삼겹살 김치찌개.*예상 원가 3,453원 · 12분 · 검증 완료/);
    expect(screen.getAllByText("임시 이미지")).toHaveLength(feed.popular.length);
  });
});
