import type {
  BaseProduct,
  CostLine,
  MenuCostBreakdown,
  CookMethod,
  DataSource,
  Ingredient,
  PackAddonOption,
  MenuType,
  MenuVariant,
  Supplier,
  VerificationStatus,
} from "@addon/domain";

/** 모든 API 응답은 출처(source)를 함께 반환한다. mock 이면 화면에 "샘플"을 표기한다. */
export interface ApiResult<T> {
  data: T;
  source: DataSource;
}

export type VerificationState = VerificationStatus | "NONE";

/** 메뉴 카드용 요약 */
export interface MenuSummary {
  id: string;
  slug: string;
  name: string;
  type: MenuType;
  tagline: string;
  basePack: Pick<BaseProduct, "id" | "slug" | "name">;
  /** 메뉴를 정의하는 추가 재료 이름 (EASY PACK 은 빈 배열) */
  mainAddons: string[];
  /** 기본 팩 외 추가 재료 수 (조미료·고명 포함) */
  addonCount: number;
  /** 1인분 예상 원가 (원 단위 반올림) */
  estimatedCost: number;
  cookMinutes: number;
  cookMethod: CookMethod;
  verification: VerificationState;
  tags: string[];
  imageUrl?: string;
}

export interface MenuFilter {
  type?: MenuType;
  verifiedOnly?: boolean;
  query?: string;
  basePackId?: string;
}

export interface BasePackWithMenus {
  pack: BaseProduct;
  manufacturer: Supplier | null;
  menus: MenuSummary[];
}

/** 완성 가이드용 재료 행 (원가 + 재료 정보) */
export interface MenuDetailLine extends CostLine {
  ingredient: Ingredient;
}

/** 메뉴 완성 가이드 */
export interface MenuDetail {
  menu: MenuVariant;
  summary: MenuSummary;
  pack: BaseProduct;
  manufacturer: Supplier | null;
  cost: MenuCostBreakdown;
  lines: MenuDetailLine[];
  /** 같은 기본 팩에서 파생된 다른 메뉴 */
  siblings: MenuSummary[];
  /** 장바구니 담기용 공급업체 정보 */
  suppliers: Supplier[];
}

/** 식자재 구매 화면 카테고리 (육류·수산은 메뉴 도입 상품으로 분리) */
export type GroceryCategory = "vegetable" | "seasoning" | "other" | "supply";

export interface GroceryItem {
  ingredient: Ingredient;
  supplier: Supplier | null;
  category: GroceryCategory;
}

/** EASY PACK 목록 항목 */
export interface EasyPackItem {
  menu: MenuSummary;
  pack: BaseProduct;
}

/** ADDON PLUS 구성 화면에 필요한 데이터 묶음 */
export interface BuilderVariant {
  id: string;
  slug: string;
  name: string;
  baseProductId: string;
  ingredients: MenuVariant["ingredients"];
  verification: VerificationState;
}

export interface BuilderData {
  packs: BaseProduct[];
  ingredients: Ingredient[];
  options: PackAddonOption[];
  variants: BuilderVariant[];
  suppliers: Supplier[];
}

export interface HomeFeed {
  popular: MenuSummary[];
  featured: BasePackWithMenus | null;
  plusMenus: MenuSummary[];
  easyPacks: MenuSummary[];
  recommended: { menu: MenuSummary; reason: string }[];
  counts: { menus: number; basePacks: number; verified: number };
}

/* ── 상권 분석 (AI 연결 전 샘플) ───────────────────── */

export interface StoreProfile {
  name: string;
  category: string;
  address: string;
  seats: number;
}

export interface MarketArea {
  id: string;
  name: string;
  locationHint: string;
  customers: string;
  peak: string;
  footTraffic: string;
  competition: string;
  /** 오피스 상권 대비 가격 수준 */
  priceIndex: number;
  defaultDailySales: number;
  note: string;
}

export interface CompetitorPrice {
  label: string;
  distanceM: number;
  price: number;
}

export interface AnalysisMenu {
  id: string;
  slug: string;
  name: string;
  type: MenuType;
  basePackName: string;
  /** 1인분 원가 (반올림 전 정확한 값 — 계산용) */
  cost: number;
  cookMinutes: number;
  verification: VerificationState;
}

export interface AnalysisContext {
  store: StoreProfile;
  areas: MarketArea[];
  menus: AnalysisMenu[];
  /** areaId → menuId → 경쟁 메뉴 가격 */
  competitors: Record<string, Record<string, CompetitorPrice[]>>;
}

/**
 * 상권 분석 저장소. 현재: 샘플 데이터 → 향후: AI 상권 분석 API
 * (원가 계산은 저장소와 무관하게 @addon/domain 의 고정 공식 사용)
 */
export interface MarketRepository {
  readonly source: DataSource;
  getAnalysisContext(): Promise<AnalysisContext>;
}

/**
 * 카탈로그 저장소 인터페이스.
 * 현재: MockCatalogRepository  →  향후: HttpCatalogRepository (NestJS API)
 */
export interface CatalogRepository {
  readonly source: DataSource;
  getHomeFeed(): Promise<HomeFeed>;
  listMenus(filter?: MenuFilter): Promise<MenuSummary[]>;
  getMenuDetail(slug: string): Promise<MenuDetail | null>;
  listEasyPacks(): Promise<EasyPackItem[]>;
  listBasePacks(): Promise<BaseProduct[]>;
  getBasePack(slug: string): Promise<BasePackWithMenus | null>;
  getBuilderData(): Promise<BuilderData>;
  listGroceries(): Promise<GroceryItem[]>;
}

/* ── 계정 (사업자 · 매장 · 배송지 · 결제 · 알림) ─────────────── */

export interface BusinessInfo {
  companyName: string;
  ownerName: string;
  /** 숫자 10자리 */
  businessNumber: string;
  /** 업태 */
  businessType: string;
  /** 종목 */
  businessItem: string;
  /** 세금계산서 수신 이메일 */
  taxEmail: string;
  /** 국세청 조회 연동 전에는 항상 NONE */
  verification: "NONE" | "VERIFIED";
}

export interface StoreInfo {
  name: string;
  category: string;
  phone: string;
  address: string;
  seats: number;
  openHours: string;
}

export interface DeliveryAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  detail: string;
  note: string;
}

export type PaymentPreference = "card" | "transfer" | "invoice";

export interface NotificationSettings {
  orderUpdates: boolean;
  priceChanges: boolean;
  newMenus: boolean;
  marketing: boolean;
}

export interface AccountProfile {
  business: BusinessInfo;
  store: StoreInfo;
  addresses: DeliveryAddress[];
  defaultAddressId: string;
  paymentPreference: PaymentPreference;
  notifications: NotificationSettings;
}

export interface AccountRepository {
  readonly source: DataSource;
  getAccount(): Promise<AccountProfile>;
}
