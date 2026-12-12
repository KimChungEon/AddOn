/**
 * ADDON PLUS 메뉴 구성 — 실제 렌더링 + 클릭 상호작용 테스트
 * (Mock 데이터 기준 기대값은 원가 공식으로 직접 계산한 값)
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockCatalogRepository } from "@/lib/api/mock-repository";
import { MenuBuilder } from "./menu-builder";

afterEach(cleanup);

async function setup(packId = "bp-kimchi-stew", variantId?: string) {
  const data = await mockCatalogRepository.getBuilderData();
  const user = userEvent.setup();
  render(<MenuBuilder data={data} initialPackId={packId} initialVariantId={variantId} />);
  const summary = () => within(document.getElementById("cost-summary")!);
  /** 원가 요약의 1인분 총 원가 (가장 큰 숫자) */
  const total = () => summary().getByText(/원$/, { selector: "p[aria-live]" }).textContent;
  return { user, summary, total };
}

describe("ADDON PLUS 메뉴 구성", () => {
  it("기본 팩만 선택된 상태: 1/2팩 원가만 계산", async () => {
    const { total } = await setup();
    expect(total()).toBe("2,100원"); // 4,200원 ÷ 2인분
  });

  it("주재료·추가 재료·사용량 변경 시 원가가 즉시 다시 계산된다", async () => {
    const { user, total } = await setup();

    await user.click(screen.getByRole("radio", { name: /삼겹살/ }));
    expect(total()).toBe("3,220원"); // 2,100 + 80g × 14원

    await user.click(screen.getByRole("button", { name: "삼겹살 늘리기" }));
    expect(total()).toBe("3,360원"); // 90g → 1,260원

    await user.click(screen.getByRole("checkbox", { name: /판두부/ }));
    expect(total()).toBe("3,540원"); // + 60g × 3원

    // 주재료 변경: 삼겹살 → 목살 (주재료는 하나만)
    await user.click(screen.getByRole("radio", { name: /목살/ }));
    expect(total()).toBe("3,450원"); // 2,100 + 90g × 13원(1,170) + 180
    expect(screen.getByRole("radio", { name: /삼겹살/ })).toHaveProperty("checked", false);
  });

  it("등록 메뉴와 비슷하면 안내하고, 구성을 맞추면 같은 메뉴로 연결된다", async () => {
    const { user, total } = await setup();
    await user.click(screen.getByRole("radio", { name: /삼겹살/ }));
    expect(screen.getByText(/‘삼겹살 김치찌개’와 비슷한 구성입니다/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "‘삼겹살 김치찌개’ 구성으로 맞추기" }));
    expect(screen.getByText("ADDON 등록 메뉴와 같은 구성입니다")).toBeTruthy();
    expect(screen.getByText(/등록 메뉴 · 검증 완료/)).toBeTruthy();
    // 2,100 + 1,120 + 180 + 52.5 = 3,452.5 → 3,453원 (메뉴 카드와 동일한 반올림)
    expect(total()).toBe("3,453원");
  });

  it("등록되지 않은 조합은 검증 전으로 표시한다", async () => {
    const { user } = await setup();
    await user.click(screen.getByRole("radio", { name: /꽁치/ }));
    await user.click(screen.getByRole("button", { name: "꽁치 통조림 늘리기" }));
    await user.click(screen.getByRole("checkbox", { name: /판두부/ }));
    expect(screen.getByText(/등록 메뉴 ‘꽁치 김치찌개’와 비슷한 구성/)).toBeTruthy();
    expect(screen.queryByText(/검증 완료/)).toBeNull();
  });

  it("판매가 입력 시 원가율·이익·목표 달성 여부를 수식대로 보여준다", async () => {
    const { user, summary } = await setup();
    await user.click(screen.getByRole("button", { name: "삼겹살 김치찌개 구성 불러오기" }));
    expect(summary().getByText("9,900원")).toBeTruthy(); // 3,452.5 ÷ 0.35 = 9,864 → 100원 올림

    await user.type(screen.getByLabelText("예상 판매가 입력"), "10000");
    expect(screen.getByLabelText("예상 판매가 입력")).toHaveProperty("value", "10,000");
    expect(summary().getByText("34.5%")).toBeTruthy();
    expect(summary().getByText("6,548원")).toBeTruthy(); // 10,000 − 3,452.5 = 6,547.5 → 6,548
    expect(summary().getByText("목표 원가율 35% 이내입니다.")).toBeTruthy();

    await user.clear(screen.getByLabelText("예상 판매가 입력"));
    await user.type(screen.getByLabelText("예상 판매가 입력"), "9000");
    expect(summary().getByText("38.4%")).toBeTruthy();
    expect(summary().getByText(/목표 원가율 35%를 넘습니다/)).toBeTruthy();
  });

  it("조리 인분 수에 따라 합계 원가와 필요한 팩 수가 바뀐다", async () => {
    const { user, summary } = await setup();
    await user.click(screen.getByRole("button", { name: "조리 인분 수 늘리기" }));
    await user.click(screen.getByRole("button", { name: "조리 인분 수 늘리기" }));
    expect(summary().getByText("3인분 조리 시 원가")).toBeTruthy();
    expect(summary().getByText("6,300원")).toBeTruthy();
    expect(summary().getByText("2팩")).toBeTruthy(); // 2인분 팩 → 3인분은 2팩
  });

  it("사용량은 조합 규칙의 최소·최대를 넘지 않는다", async () => {
    const { user } = await setup();
    await user.click(screen.getByRole("radio", { name: /삼겹살/ }));
    const dec = screen.getByRole("button", { name: "삼겹살 줄이기" });
    for (let i = 0; i < 6; i++) await user.click(dec); // 80 → 40g (최소)
    expect(dec).toHaveProperty("disabled", true);
    expect(within(screen.getByRole("group", { name: "삼겹살 사용량" })).getByText("40g")).toBeTruthy();
  });

  it("기본 팩을 바꾸면 구성이 초기화되고 필수 재료가 포함된다", async () => {
    const { user, total } = await setup();
    await user.click(screen.getByRole("radio", { name: /삼겹살/ }));
    await user.click(screen.getByRole("radio", { name: /로제 파스타 소스 팩/ }));
    // 1,700 (1/2팩) + 스파게티면 100g × 4.2원 = 2,120원
    expect(total()).toBe("2,120원");
    const noodle = screen.getByRole("checkbox", { name: /스파게티면/ });
    expect(noodle).toHaveProperty("checked", true);
    expect(noodle).toHaveProperty("disabled", true);
    expect(screen.queryByRole("radio", { name: /삼겹살/ })).toBeNull();
  });

  it("등록 메뉴 구성으로 시작할 수 있다 (완성 가이드 → 원가 조정)", async () => {
    const { total } = await setup("bp-duruchigi", "mv-pork-belly-duruchigi");
    expect(screen.getByRole("radio", { name: /삼겹살/ })).toHaveProperty("checked", true);
    expect(screen.getByText("ADDON 등록 메뉴와 같은 구성입니다")).toBeTruthy();
    // 1,800 + 150g×14(2,100) + 양파 40g×1.8(72) + 대파 20g×3.5(70) + 통깨 2g×12(24) = 4,066
    expect(total()).toBe("4,066원");
  });
});
