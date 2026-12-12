/**
 * ADDON 도메인 타입
 *
 * 핵심 관계:
 *   BaseProduct(기본 팩) 1 ── N MenuVariant(완성 메뉴)
 *   MenuVariant 1 ── N MenuIngredient(추가 재료·조미료)
 *   MenuVariant 1 ── N MenuStep(조리 순서)
 *   MenuVariant 1 ── 0..1 MenuVerification(검증 정보)
 *
 * 이 타입은 향후 Prisma 모델 / NestJS DTO 와 1:1로 대응하도록 설계한다.
 * 금액은 모두 원(KRW) 단위의 number. (DB 저장 시 정수 또는 Decimal)
 */

/** 데이터 출처. mock 데이터는 화면에서 반드시 "샘플"로 표기한다. */
export type DataSource = "mock" | "api";

/** 기본 단위. 원가 계산은 이 단위로 정규화해서 수행한다. */
export type BaseUnit = "g" | "ml" | "ea";
/** 입력에 허용하는 단위 (kg, L 은 g, ml 로 환산) */
export type Unit = BaseUnit | "kg" | "L";

/**
 * 기본 팩 종류
 * - EASY_PACK: 추가 재료 없이 단독으로 완성되는 원팩 상품
 * - BASE_PACK: 추가 재료를 더해 ADDON PLUS 메뉴를 만드는 기반 상품
 */
export type PackKind = "EASY_PACK" | "BASE_PACK";

/** 완성 메뉴 종류. EASY_PACK 은 우열이 아닌 "구성 방식"의 차이다. */
export type MenuType = "EASY_PACK" | "ADDON_PLUS";

export type CookMethod =
  | "BOIL" // 물 넣고 끓이기
  | "MICROWAVE" // 전자레인지
  | "FRY" // 튀김
  | "REHEAT" // 데우기
  | "STIR_FRY" // 볶기
  | "PASTA"; // 면 삶기 + 소스

export type StorageType = "FROZEN" | "CHILLED" | "AMBIENT";

export type IngredientCategory =
  | "MEAT"
  | "SEAFOOD"
  | "VEGETABLE"
  | "TOFU_EGG"
  | "GRAIN_NOODLE"
  | "SEASONING"
  | "OTHER"
  | "SUPPLY"; // 부자재(포장 용기 등)

export interface Supplier {
  id: string;
  name: string;
  /** 공급업체 유형 (제조사 / 육가공 / 수산 / 청과 / 종합식자재 등) */
  kind: string;
  region: string;
}

export interface BaseProduct {
  id: string;
  slug: string;
  name: string;
  kind: PackKind;
  /** 메뉴명 조합용 요리 이름 (예: "김치찌개" → "삼겹살 김치찌개") */
  dishName: string;
  summary: string;
  description: string;
  manufacturerId: string;
  netWeightG: number;
  /** 팩 1개로 만들 수 있는 인분 수 */
  servingsPerPack: number;
  /** 팩 1개당 예상 공급가 (원) */
  supplyPrice: number;
  storage: StorageType;
  cookMethod: CookMethod;
  /** 기본 조리 방법 (팩 단독 기준) */
  baseCookSteps: string[];
  baseCookMinutes: number;
  imageUrl?: string;
}

export interface Ingredient {
  id: string;
  slug: string;
  name: string;
  category: IngredientCategory;
  origin?: string;
  spec?: string;
  supplierId: string;
  /** 구매 단위 수량 (예: 1000) */
  packQuantity: number;
  /** 구매 단위 (예: g) */
  packUnit: Unit;
  /** 구매 단위당 공급가 (원) */
  packPrice: number;
  imageUrl?: string;
}

/** 메뉴에서 재료가 맡는 역할 */
export type IngredientRole =
  | "MAIN_ADDON" // 메뉴를 정의하는 추가 재료 (삼겹살, 목살, 꽁치 …)
  | "SUB_ADDON" // 보조 추가 재료 (두부, 채소 …)
  | "SEASONING" // 추가 조미료
  | "GARNISH"; // 고명

export interface MenuIngredient {
  ingredientId: string;
  /** 1인분 기준 사용량 */
  quantity: number;
  unit: Unit;
  role: IngredientRole;
}

export interface MenuStep {
  order: number;
  title: string;
  detail: string;
  minutes: number;
}

export interface Tableware {
  name: string;
  note: string;
}

export interface Plating {
  summary: string;
  tips: string[];
  tableware: Tableware[];
}

export type VerificationStatus = "VERIFIED" | "IN_REVIEW";

export interface MenuVerification {
  status: VerificationStatus;
  /** ISO date */
  checkedAt: string;
  method: string;
  note: string;
}

export interface MenuVariant {
  id: string;
  slug: string;
  name: string;
  type: MenuType;
  baseProductId: string;
  /** 1회 조리에 사용하는 기본 팩 수량 (1인분 기준, 예: 0.5 = 2인분 팩의 절반) */
  basePackQuantity: number;
  tagline: string;
  description: string;
  ingredients: MenuIngredient[];
  steps: MenuStep[];
  plating: Plating;
  /** 검증 정보. null 이면 미검증 — ADDON 검증 표시를 하지 않는다. */
  verification: MenuVerification | null;
  tags: string[];
  imageUrl?: string;
}

/**
 * 기본 팩별 추가 가능 재료 (조합 규칙).
 * ADDON PLUS 구성 화면에서 선택지와 기본 사용량·범위를 결정한다.
 * DB: base_product_addon_options
 */
export interface PackAddonOption {
  basePackId: string;
  ingredientId: string;
  role: IngredientRole;
  /** 1인분 기본 사용량 */
  defaultQuantity: number;
  unit: Unit;
  step: number;
  min: number;
  max: number;
  /** 항상 포함되어야 하는 재료 (예: 파스타 소스 팩의 면) */
  required?: boolean;
}
