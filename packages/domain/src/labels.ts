import type { CookMethod, IngredientCategory, MenuType, StorageType, VerificationStatus } from "./types";

export const MENU_TYPE_LABEL: Record<MenuType, string> = {
  EASY_PACK: "EASY PACK",
  ADDON_PLUS: "ADDON PLUS",
};

/** 등급이 아닌 구성 방식의 차이를 설명 */
export const MENU_TYPE_DESCRIPTION: Record<MenuType, string> = {
  EASY_PACK: "원팩 하나로 완성하는 간편 조리",
  ADDON_PLUS: "기본 팩에 재료를 더해 완성하는 메뉴",
};

export const COOK_METHOD_LABEL: Record<CookMethod, string> = {
  BOIL: "끓이기",
  MICROWAVE: "전자레인지",
  FRY: "튀김",
  REHEAT: "데우기",
  STIR_FRY: "볶기",
  PASTA: "면 삶기",
};

export const STORAGE_LABEL: Record<StorageType, string> = {
  FROZEN: "냉동",
  CHILLED: "냉장",
  AMBIENT: "상온",
};

export const INGREDIENT_CATEGORY_LABEL: Record<IngredientCategory, string> = {
  MEAT: "육류",
  SEAFOOD: "수산",
  VEGETABLE: "채소",
  TOFU_EGG: "두부·계란",
  GRAIN_NOODLE: "밥·면",
  SEASONING: "양념",
  OTHER: "기타 식자재",
  SUPPLY: "부자재",
};

export const VERIFICATION_LABEL: Record<VerificationStatus | "NONE", string> = {
  VERIFIED: "검증 완료",
  IN_REVIEW: "검증 진행 중",
  NONE: "검증 전",
};
