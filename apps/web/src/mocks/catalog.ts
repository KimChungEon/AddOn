/**
 * ⚠️ MOCK DATA — 화면 개발용 샘플 데이터입니다.
 *
 * - 공급업체명, 공급가, 중량, 검증 기록은 모두 가상의 값입니다.
 * - 실제 공급가나 시장조사 결과가 아닙니다.
 * - 실제 API 연결 시 src/lib/api 계층에서 이 파일 대신 서버 응답을 사용합니다.
 */
import type { BaseProduct, Ingredient, PackAddonOption, Supplier } from "@addon/domain";

export const suppliers: Supplier[] = [
  { id: "sup-gaon", name: "가온식품", kind: "기본 팩 제조", region: "경기 이천" },
  { id: "sup-onsaemi", name: "온새미미트", kind: "육가공", region: "충북 음성" },
  { id: "sup-bada", name: "바다곳간", kind: "수산 가공", region: "부산 사하" },
  { id: "sup-pureun", name: "푸른들청과", kind: "청과", region: "서울 송파" },
  { id: "sup-hansang", name: "한상식자재", kind: "종합 식자재·부자재", region: "경기 김포" },
];

export const baseProducts: BaseProduct[] = [
  // ── ADDON PLUS 기반 팩 ─────────────────────────
  {
    id: "bp-kimchi-stew",
    slug: "kimchi-stew-pack",
    name: "김치찌개 기본 팩",
    kind: "BASE_PACK",
    dishName: "김치찌개",
    summary: "물 500ml만 넣고 끓이면 완성되는 묵은지 김치찌개 베이스",
    description:
      "숙성 묵은지와 김치찌개 양념을 한 팩에 담았습니다. 단독으로도 기본 김치찌개가 완성되며, 고기나 생선을 더해 다양한 김치찌개 메뉴로 확장할 수 있습니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 600,
    servingsPerPack: 2,
    supplyPrice: 4200,
    storage: "CHILLED",
    cookMethod: "BOIL",
    baseCookSteps: ["냄비에 팩 내용물과 물 500ml를 넣습니다.", "센 불에서 끓어오르면 중불로 줄여 8분간 끓입니다."],
    baseCookMinutes: 10,
  },
  {
    id: "bp-doenjang-stew",
    slug: "doenjang-stew-pack",
    name: "된장찌개 기본 팩",
    kind: "BASE_PACK",
    dishName: "된장찌개",
    summary: "재래 된장과 육수 농축액, 손질 채소가 들어간 된장찌개 베이스",
    description:
      "재래 된장과 멸치·다시마 육수 농축액, 손질 애호박·양파가 들어 있습니다. 차돌박이, 우삼겹 등을 더해 매장 시그니처 된장 메뉴를 만들 수 있습니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 500,
    servingsPerPack: 2,
    supplyPrice: 3800,
    storage: "CHILLED",
    cookMethod: "BOIL",
    baseCookSteps: ["냄비에 물 450ml와 팩 내용물을 넣습니다.", "끓어오르면 중불에서 6분간 끓입니다."],
    baseCookMinutes: 8,
  },
  {
    id: "bp-duruchigi",
    slug: "duruchigi-pack",
    name: "두루치기 양념 팩",
    kind: "BASE_PACK",
    dishName: "두루치기",
    summary: "고추장·고춧가루 베이스 두루치기 양념과 손질 채소",
    description:
      "고추장과 고춧가루를 배합한 두루치기 양념에 손질 양배추·양파가 함께 들어 있습니다. 고기를 더해 볶으면 두루치기 메뉴가 완성됩니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 400,
    servingsPerPack: 2,
    supplyPrice: 3600,
    storage: "CHILLED",
    cookMethod: "STIR_FRY",
    baseCookSteps: ["팬을 달군 뒤 팩 내용물을 넣습니다.", "중불에서 4분간 볶습니다. (단독 조리 시 채소 볶음)"],
    baseCookMinutes: 6,
  },
  {
    id: "bp-stir-kimchi",
    slug: "stir-fried-kimchi-pack",
    name: "볶음김치 기본 팩",
    kind: "BASE_PACK",
    dishName: "볶음김치",
    summary: "들기름에 볶아낸 볶음김치, 데우기만 하면 완성",
    description:
      "들기름과 설탕을 넣어 볶은 김치입니다. 두부, 돼지고기 등을 곁들여 두부김치나 김치볶음 메뉴로 활용합니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 300,
    servingsPerPack: 2,
    supplyPrice: 2600,
    storage: "CHILLED",
    cookMethod: "STIR_FRY",
    baseCookSteps: ["팬에 팩 내용물을 넣고 중불에서 3분간 데웁니다."],
    baseCookMinutes: 4,
  },
  {
    id: "bp-rose-sauce",
    slug: "rose-pasta-sauce-pack",
    name: "로제 파스타 소스 팩",
    kind: "BASE_PACK",
    dishName: "로제 파스타",
    summary: "토마토와 생크림을 배합한 로제 소스",
    description:
      "토마토 페이스트와 생크림, 파르미지아노 치즈를 배합한 로제 소스입니다. 면과 새우, 베이컨 등을 더해 파스타 메뉴로 완성합니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 360,
    servingsPerPack: 2,
    supplyPrice: 3400,
    storage: "CHILLED",
    cookMethod: "PASTA",
    baseCookSteps: ["팬에 소스를 넣고 약불에서 2분간 데웁니다.", "삶은 면을 넣고 1분간 버무립니다."],
    baseCookMinutes: 12,
  },
  {
    id: "bp-jjajang",
    slug: "jjajang-sauce-pack",
    name: "짜장 소스 팩",
    kind: "BASE_PACK",
    dishName: "짜장덮밥",
    summary: "춘장을 볶아 만든 짜장 소스, 양파·감자 포함",
    description:
      "볶은 춘장에 양파와 감자를 넣어 만든 짜장 소스입니다. 고기와 채소를 더해 짜장밥, 짜장면 메뉴로 확장할 수 있습니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 400,
    servingsPerPack: 2,
    supplyPrice: 3000,
    storage: "CHILLED",
    cookMethod: "STIR_FRY",
    baseCookSteps: ["팬에 소스와 물 50ml를 넣고 중불에서 3분간 데웁니다."],
    baseCookMinutes: 5,
  },

  // ── EASY PACK (원팩) ─────────────────────────
  {
    id: "ep-tteokbokki",
    slug: "microwave-tteokbokki",
    name: "전자레인지 국물떡볶이",
    kind: "EASY_PACK",
    dishName: "국물떡볶이",
    summary: "용기째 전자레인지 4분, 1인분 국물떡볶이",
    description: "쌀떡, 어묵, 소스가 한 용기에 담겨 있어 전자레인지만으로 조리가 끝납니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 380,
    servingsPerPack: 1,
    supplyPrice: 2900,
    storage: "FROZEN",
    cookMethod: "MICROWAVE",
    baseCookSteps: ["뚜껑을 살짝 열고 전자레인지(700W)에서 4분 데웁니다.", "꺼내어 한 번 저은 뒤 그릇에 담습니다."],
    baseCookMinutes: 5,
  },
  {
    id: "ep-tonkatsu",
    slug: "pork-loin-tonkatsu",
    name: "등심 돈까스",
    kind: "EASY_PACK",
    dishName: "돈까스",
    summary: "빵가루까지 입혀진 등심 돈까스, 튀기기만 하면 완성",
    description: "국내산 등심에 생빵가루를 입혀 냉동한 돈까스입니다. 해동 없이 바로 튀깁니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 180,
    servingsPerPack: 1,
    supplyPrice: 2400,
    storage: "FROZEN",
    cookMethod: "FRY",
    baseCookSteps: ["기름을 170℃로 예열합니다.", "냉동 상태 그대로 5분간 튀긴 뒤 1분 레스팅합니다."],
    baseCookMinutes: 7,
  },
  {
    id: "ep-yukgaejang",
    slug: "beef-yukgaejang",
    name: "소고기 육개장",
    kind: "EASY_PACK",
    dishName: "육개장",
    summary: "물 추가 없이 그대로 끓이는 1인분 육개장",
    description: "결대로 찢은 소고기와 고사리, 대파가 들어간 육개장입니다. 냄비에 붓고 끓이기만 합니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 600,
    servingsPerPack: 1,
    supplyPrice: 4300,
    storage: "FROZEN",
    cookMethod: "BOIL",
    baseCookSteps: ["냄비에 내용물을 붓습니다.", "끓어오른 뒤 3분간 더 끓입니다."],
    baseCookMinutes: 8,
  },
  {
    id: "ep-kimchi-fried-rice",
    slug: "cheese-kimchi-fried-rice",
    name: "치즈 김치볶음밥",
    kind: "EASY_PACK",
    dishName: "김치볶음밥",
    summary: "팬에 데우기만 하는 김치볶음밥, 모짜렐라 포함",
    description: "볶아서 급속 냉동한 김치볶음밥과 모짜렐라 치즈가 함께 들어 있습니다.",
    manufacturerId: "sup-gaon",
    netWeightG: 300,
    servingsPerPack: 1,
    supplyPrice: 2300,
    storage: "FROZEN",
    cookMethod: "REHEAT",
    baseCookSteps: ["달군 팬에 볶음밥을 넣고 중불에서 4분 볶습니다.", "치즈를 올리고 뚜껑을 덮어 1분간 녹입니다."],
    baseCookMinutes: 6,
  },
];

export const ingredients: Ingredient[] = [
  // 육류
  { id: "ing-pork-belly", slug: "pork-belly", name: "삼겹살", category: "MEAT", origin: "수입(스페인)", spec: "냉동 · 찌개용 슬라이스", supplierId: "sup-onsaemi", packQuantity: 1, packUnit: "kg", packPrice: 14000 },
  { id: "ing-pork-neck", slug: "pork-neck", name: "목살", category: "MEAT", origin: "수입(칠레)", spec: "냉동 · 찌개/볶음용", supplierId: "sup-onsaemi", packQuantity: 1, packUnit: "kg", packPrice: 13000 },
  { id: "ing-chadol", slug: "beef-brisket-chadol", name: "차돌박이", category: "MEAT", origin: "수입(미국)", spec: "냉동 · 슬라이스", supplierId: "sup-onsaemi", packQuantity: 1, packUnit: "kg", packPrice: 22000 },
  { id: "ing-usamgyeop", slug: "beef-short-plate", name: "우삼겹", category: "MEAT", origin: "수입(미국)", spec: "냉동 · 슬라이스", supplierId: "sup-onsaemi", packQuantity: 1, packUnit: "kg", packPrice: 16000 },
  { id: "ing-bacon", slug: "bacon", name: "베이컨", category: "MEAT", origin: "국내 가공", spec: "냉장 · 슬라이스", supplierId: "sup-onsaemi", packQuantity: 1, packUnit: "kg", packPrice: 12000 },
  // 수산
  { id: "ing-saury", slug: "canned-saury", name: "꽁치 통조림", category: "SEAFOOD", origin: "국내 가공", spec: "400g 캔", supplierId: "sup-bada", packQuantity: 400, packUnit: "g", packPrice: 3200 },
  { id: "ing-shrimp", slug: "peeled-shrimp", name: "새우살", category: "SEAFOOD", origin: "수입(베트남)", spec: "냉동 · 손질 21/25", supplierId: "sup-bada", packQuantity: 1, packUnit: "kg", packPrice: 18000 },
  // 두부·계란
  { id: "ing-tofu", slug: "tofu", name: "판두부", category: "TOFU_EGG", origin: "국내 제조", spec: "1kg 판", supplierId: "sup-hansang", packQuantity: 1, packUnit: "kg", packPrice: 3000 },
  // 채소
  { id: "ing-green-onion", slug: "green-onion", name: "대파", category: "VEGETABLE", origin: "국내산", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 3500 },
  { id: "ing-onion", slug: "onion", name: "양파", category: "VEGETABLE", origin: "국내산", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 1800 },
  { id: "ing-cheongyang", slug: "cheongyang-pepper", name: "청양고추", category: "VEGETABLE", origin: "국내산", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 9000 },
  { id: "ing-zucchini", slug: "zucchini", name: "애호박", category: "VEGETABLE", origin: "국내산", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 4000 },
  { id: "ing-garlic-slice", slug: "sliced-garlic", name: "편마늘", category: "VEGETABLE", origin: "국내산", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 9500 },
  // 밥·면
  { id: "ing-rice", slug: "cooked-rice", name: "공기밥", category: "GRAIN_NOODLE", spec: "210g 즉석밥", supplierId: "sup-hansang", packQuantity: 1, packUnit: "ea", packPrice: 650 },
  { id: "ing-spaghetti", slug: "spaghetti", name: "스파게티면", category: "GRAIN_NOODLE", origin: "수입(이탈리아)", spec: "건면", supplierId: "sup-hansang", packQuantity: 1, packUnit: "kg", packPrice: 4200 },
  // 양념
  { id: "ing-chili-powder", slug: "chili-powder", name: "고춧가루", category: "SEASONING", origin: "국내산", supplierId: "sup-hansang", packQuantity: 1, packUnit: "kg", packPrice: 18000 },
  { id: "ing-sesame-oil", slug: "sesame-oil", name: "참기름", category: "SEASONING", supplierId: "sup-hansang", packQuantity: 1800, packUnit: "ml", packPrice: 19000 },
  { id: "ing-sesame", slug: "roasted-sesame", name: "통깨", category: "SEASONING", supplierId: "sup-hansang", packQuantity: 1, packUnit: "kg", packPrice: 12000 },
  { id: "ing-parsley", slug: "dried-parsley", name: "파슬리 가루", category: "SEASONING", supplierId: "sup-hansang", packQuantity: 100, packUnit: "g", packPrice: 2500 },
  { id: "ing-pepper", slug: "black-pepper", name: "후추", category: "SEASONING", supplierId: "sup-hansang", packQuantity: 450, packUnit: "g", packPrice: 9000 },
  { id: "ing-soy-sauce", slug: "soy-sauce", name: "진간장", category: "SEASONING", spec: "업소용", supplierId: "sup-hansang", packQuantity: 13000, packUnit: "ml", packPrice: 26000 },
  { id: "ing-garlic-minced", slug: "minced-garlic", name: "다진마늘", category: "SEASONING", origin: "국내산", spec: "냉동", supplierId: "sup-hansang", packQuantity: 1, packUnit: "kg", packPrice: 8500 },
  // 채소 (식자재 구매 전용)
  { id: "ing-cabbage", slug: "cabbage", name: "양배추", category: "VEGETABLE", origin: "국내산", spec: "1통 (약 2kg)", supplierId: "sup-pureun", packQuantity: 1, packUnit: "ea", packPrice: 3200 },
  { id: "ing-lettuce", slug: "lettuce", name: "청상추", category: "VEGETABLE", origin: "국내산", spec: "쌈용", supplierId: "sup-pureun", packQuantity: 1, packUnit: "kg", packPrice: 7000 },
  // 기타 식자재
  { id: "ing-egg", slug: "egg", name: "계란", category: "TOFU_EGG", origin: "국내산", spec: "특란 30구", supplierId: "sup-hansang", packQuantity: 30, packUnit: "ea", packPrice: 7800 },
  { id: "ing-cooking-oil", slug: "cooking-oil", name: "식용유", category: "OTHER", spec: "대두유 18L", supplierId: "sup-hansang", packQuantity: 18, packUnit: "L", packPrice: 52000 },
  { id: "ing-danmuji", slug: "danmuji", name: "단무지", category: "OTHER", spec: "슬라이스 3kg", supplierId: "sup-hansang", packQuantity: 3, packUnit: "kg", packPrice: 6500 },
  // 부자재 (포장재 · 식기)
  { id: "sup-container", slug: "takeout-container", name: "사각 포장용기", category: "SUPPLY", spec: "1,000ml · 뚜껑 포함 50개", supplierId: "sup-hansang", packQuantity: 50, packUnit: "ea", packPrice: 9500 },
  { id: "sup-gloves", slug: "vinyl-gloves", name: "위생 비닐장갑", category: "SUPPLY", spec: "200매", supplierId: "sup-hansang", packQuantity: 200, packUnit: "ea", packPrice: 2500 },
  { id: "sup-ttukbaegi", slug: "ttukbaegi-16", name: "1인 뚝배기", category: "SUPPLY", spec: "16cm · 받침 별도", supplierId: "sup-hansang", packQuantity: 1, packUnit: "ea", packPrice: 6500 },
  { id: "sup-ttukbaegi-stand", slug: "ttukbaegi-stand", name: "뚝배기 받침", category: "SUPPLY", spec: "원목", supplierId: "sup-hansang", packQuantity: 1, packUnit: "ea", packPrice: 2800 },
  { id: "sup-iron-plate", slug: "cast-iron-plate", name: "무쇠 철판 (타원형)", category: "SUPPLY", spec: "나무 받침 포함", supplierId: "sup-hansang", packQuantity: 1, packUnit: "ea", packPrice: 18000 },
  { id: "sup-pasta-bowl", slug: "rim-pasta-bowl", name: "림 파스타 볼", category: "SUPPLY", spec: "26cm · 아이보리", supplierId: "sup-hansang", packQuantity: 1, packUnit: "ea", packPrice: 9000 },
];

/**
 * 기본 팩별 추가 가능 재료 (샘플 조합 규칙)
 * defaultQuantity / step / min / max 는 1인분 기준.
 */
const opt = (
  basePackId: string,
  ingredientId: string,
  role: PackAddonOption["role"],
  defaultQuantity: number,
  unit: PackAddonOption["unit"],
  step: number,
  min: number,
  max: number,
  required = false,
): PackAddonOption => ({ basePackId, ingredientId, role, defaultQuantity, unit, step, min, max, required });

export const packAddonOptions: PackAddonOption[] = [
  // 김치찌개
  opt("bp-kimchi-stew", "ing-pork-belly", "MAIN_ADDON", 80, "g", 10, 40, 200),
  opt("bp-kimchi-stew", "ing-pork-neck", "MAIN_ADDON", 90, "g", 10, 40, 200),
  opt("bp-kimchi-stew", "ing-saury", "MAIN_ADDON", 200, "g", 50, 100, 400),
  opt("bp-kimchi-stew", "ing-tofu", "SUB_ADDON", 60, "g", 10, 30, 150),
  opt("bp-kimchi-stew", "ing-onion", "SUB_ADDON", 30, "g", 10, 10, 80),
  opt("bp-kimchi-stew", "ing-cheongyang", "SEASONING", 5, "g", 1, 1, 15),
  opt("bp-kimchi-stew", "ing-chili-powder", "SEASONING", 2, "g", 1, 1, 6),
  opt("bp-kimchi-stew", "ing-green-onion", "GARNISH", 15, "g", 5, 5, 40),
  // 된장찌개
  opt("bp-doenjang-stew", "ing-chadol", "MAIN_ADDON", 70, "g", 10, 40, 150),
  opt("bp-doenjang-stew", "ing-usamgyeop", "MAIN_ADDON", 70, "g", 10, 40, 150),
  opt("bp-doenjang-stew", "ing-tofu", "SUB_ADDON", 60, "g", 10, 30, 150),
  opt("bp-doenjang-stew", "ing-zucchini", "SUB_ADDON", 30, "g", 10, 10, 80),
  opt("bp-doenjang-stew", "ing-rice", "SUB_ADDON", 1, "ea", 1, 1, 2),
  opt("bp-doenjang-stew", "ing-cheongyang", "SEASONING", 5, "g", 1, 1, 15),
  opt("bp-doenjang-stew", "ing-green-onion", "GARNISH", 10, "g", 5, 5, 40),
  // 두루치기
  opt("bp-duruchigi", "ing-pork-belly", "MAIN_ADDON", 150, "g", 10, 100, 250),
  opt("bp-duruchigi", "ing-pork-neck", "MAIN_ADDON", 150, "g", 10, 100, 250),
  opt("bp-duruchigi", "ing-onion", "SUB_ADDON", 40, "g", 10, 10, 100),
  opt("bp-duruchigi", "ing-green-onion", "SUB_ADDON", 20, "g", 5, 5, 50),
  opt("bp-duruchigi", "ing-cheongyang", "SEASONING", 5, "g", 1, 1, 15),
  opt("bp-duruchigi", "ing-sesame", "GARNISH", 2, "g", 1, 1, 5),
  // 볶음김치 (두부김치)
  opt("bp-stir-kimchi", "ing-tofu", "MAIN_ADDON", 200, "g", 50, 100, 400),
  opt("bp-stir-kimchi", "ing-pork-belly", "SUB_ADDON", 60, "g", 10, 30, 150),
  opt("bp-stir-kimchi", "ing-sesame-oil", "SEASONING", 3, "ml", 1, 1, 10),
  opt("bp-stir-kimchi", "ing-sesame", "GARNISH", 1, "g", 1, 1, 5),
  // 로제 파스타 소스
  opt("bp-rose-sauce", "ing-shrimp", "MAIN_ADDON", 70, "g", 10, 40, 150),
  opt("bp-rose-sauce", "ing-bacon", "MAIN_ADDON", 50, "g", 10, 30, 120),
  opt("bp-rose-sauce", "ing-spaghetti", "SUB_ADDON", 100, "g", 10, 80, 160, true),
  opt("bp-rose-sauce", "ing-garlic-slice", "SUB_ADDON", 8, "g", 2, 2, 20),
  opt("bp-rose-sauce", "ing-onion", "SUB_ADDON", 30, "g", 10, 10, 80),
  opt("bp-rose-sauce", "ing-pepper", "SEASONING", 0.5, "g", 0.5, 0.5, 2),
  opt("bp-rose-sauce", "ing-parsley", "GARNISH", 0.5, "g", 0.5, 0.5, 2),
  // 짜장 소스
  opt("bp-jjajang", "ing-pork-neck", "MAIN_ADDON", 70, "g", 10, 40, 150),
  opt("bp-jjajang", "ing-pork-belly", "MAIN_ADDON", 70, "g", 10, 40, 150),
  opt("bp-jjajang", "ing-rice", "SUB_ADDON", 1, "ea", 1, 1, 2, true),
  opt("bp-jjajang", "ing-onion", "SUB_ADDON", 40, "g", 10, 10, 100),
  opt("bp-jjajang", "ing-zucchini", "SUB_ADDON", 30, "g", 10, 10, 80),
];
