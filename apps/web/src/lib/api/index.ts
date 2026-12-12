/**
 * 데이터 접근 진입점. 화면(Presentation)은 이 모듈만 사용한다.
 *
 * 현재는 Mock 저장소만 존재한다.
 * NestJS API 연결 시 HttpCatalogRepository 를 추가하고
 * NEXT_PUBLIC_DATA_SOURCE=api 로 전환한다. (화면 코드는 변경 불필요)
 */
import { mockAccountRepository } from "./account-mock-repository";
import { mockMarketRepository } from "./market-mock-repository";
import { mockCatalogRepository } from "./mock-repository";
import type { DataSource } from "@addon/domain";
import type { AccountRepository, ApiResult, CatalogRepository, MarketRepository } from "./types";

const repository: CatalogRepository = mockCatalogRepository;

async function wrap<T>(data: Promise<T>, source: DataSource = repository.source): Promise<ApiResult<T>> {
  return { data: await data, source };
}

export const catalogApi = {
  getHomeFeed: () => wrap(repository.getHomeFeed()),
  listMenus: (...args: Parameters<CatalogRepository["listMenus"]>) => wrap(repository.listMenus(...args)),
  getMenuDetail: (slug: string) => wrap(repository.getMenuDetail(slug)),
  listEasyPacks: () => wrap(repository.listEasyPacks()),
  listBasePacks: () => wrap(repository.listBasePacks()),
  getBasePack: (slug: string) => wrap(repository.getBasePack(slug)),
  getBuilderData: () => wrap(repository.getBuilderData()),
  listGroceries: () => wrap(repository.listGroceries()),
};

/** 상권 분석 — AI 연결 시 이 저장소만 교체 */
const marketRepository: MarketRepository = mockMarketRepository;

export const marketApi = {
  getAnalysisContext: async (): Promise<ApiResult<Awaited<ReturnType<MarketRepository["getAnalysisContext"]>>>> => ({
    data: await marketRepository.getAnalysisContext(),
    source: marketRepository.source,
  }),
};

/** 계정 (마이페이지 · 결제 화면 공용) — 현재 샘플. 로그인 연동 후 사용자별 API 로 교체 */
const accountRepository: AccountRepository = mockAccountRepository;

export const accountApi = {
  getAccount: () => wrap(accountRepository.getAccount(), accountRepository.source),
};

export type * from "./types";
