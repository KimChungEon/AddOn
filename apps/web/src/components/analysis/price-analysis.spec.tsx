/**
 * 상권 분석 · 가격 추천 — 렌더링 + 상호작용 테스트
 * 기대값은 recommendPrice / estimateMonthly 공식으로 직접 계산한 값
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockMarketRepository } from "@/lib/api/market-mock-repository";
import { PriceAnalysis } from "./price-analysis";

afterEach(cleanup);

async function setup(menuId = "mv-pork-belly-kimchi-stew") {
  const context = await mockMarketRepository.getAnalysisContext();
  const user = userEvent.setup();
  render(<PriceAnalysis context={context} initialMenuId={menuId} />);
  const recommended = () => screen.getByText(/원$/, { selector: "p[aria-live]" }).textContent;
  return { user, recommended };
}

describe("AI 상권 분석 · 가격 추천 (샘플)", () => {
  it("시장가로 목표 원가율을 지킬 수 있으면 시장가를 추천", async () => {
    const { recommended } = await setup();
    // 원가 3,452.5 / 목표가 9,900 / 경쟁 중앙값 10,000
    expect(recommended()).toBe("10,000원");
    expect(screen.getByText(/시장가를 추천합니다/)).toBeTruthy();
    expect(screen.getAllByText("34.5%").length).toBeGreaterThan(0);
    // 월 예상: 40그릇 × 26일 = 1,040그릇
    expect(screen.getByText("10,400,000원")).toBeTruthy();
    expect(screen.getByText("− 3,590,600원")).toBeTruthy();
    expect(screen.getByText("6,809,400원")).toBeTruthy();
  });

  it("상권을 바꾸면 경쟁 가격과 추천 근거가 바뀐다", async () => {
    const { user, recommended } = await setup();
    await user.click(screen.getByRole("radio", { name: "대학가" }));
    // 대학가 중앙값 9,000 < 목표가 9,900 → 목표가 500원 올림 = 10,000
    expect(recommended()).toBe("10,000원");
    expect(screen.getByText(/목표가 기준으로 추천/)).toBeTruthy();
    expect(screen.getByText(/상권 기본값 35그릇/)).toBeTruthy();
  });

  it("메뉴를 바꾸면 원가 기준으로 다시 계산한다", async () => {
    const { user, recommended } = await setup();
    await user.selectOptions(screen.getByLabelText("메뉴"), "mv-pork-belly-duruchigi");
    // 원가 4,066 → 목표가 11,700 / 중앙값 11,500 → 12,000
    expect(recommended()).toBe("12,000원");
    expect(screen.getByText(/목표가 = 원가 ÷ 0.35 \(100원 올림\) = 11,700원/)).toBeTruthy();
  });

  it("판매가와 일 판매량을 조정하면 원가율·월 이익이 즉시 바뀐다", async () => {
    const { user } = await setup();
    const input = screen.getByLabelText("판매가");
    await user.clear(input);
    await user.type(input, "9000");
    expect(screen.getByText("38.4%")).toBeTruthy(); // 3,452.5 ÷ 9,000

    await user.click(screen.getByRole("button", { name: "일 판매량 늘리기" })); // 40 → 45
    // (9,000 − 3,452.5) × 45 × 26 = 6,490,575
    expect(screen.getByText("6,490,575원")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /추천가\(10,000원\)로 되돌리기/ }));
    expect(screen.getByLabelText("판매가")).toHaveProperty("value", "10,000");
  });
});
