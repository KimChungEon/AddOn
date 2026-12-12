/**
 * ⚠️ MOCK DATA — 완성 메뉴 샘플.
 *
 * 구조 원칙
 * - 모든 완성 메뉴는 baseProductId 로 기본 팩을 참조한다. (완성 메뉴 ≠ 기본 팩)
 * - ADDON_PLUS: 기본 팩 + ingredients(추가 재료, 1개 이상)
 * - EASY_PACK : 기본 팩(원팩) 단독, ingredients 는 비어 있다.
 * - verification 은 화면 확인용 샘플 기록이다. 실제 검증을 거친 메뉴가 아니다.
 */
import type { MenuVariant, Plating } from "@addon/domain";

const stewPlating = (extra: string): Plating => ({
  summary: `뚝배기에 담아 끓는 상태로 제공합니다. ${extra}`,
  tips: ["국물은 뚝배기 8부까지만 채웁니다.", "대파는 제공 직전에 올려 색을 살립니다.", "공기밥과 기본 반찬 3종을 함께 놓습니다."],
  tableware: [
    { name: "1인 뚝배기 (16cm)", note: "보온 유지, 끓는 상태 그대로 제공" },
    { name: "뚝배기 받침", note: "나무 또는 스테인리스" },
    { name: "공기 · 반찬 종지", note: "백자 또는 유기 톤" },
  ],
});

export const menus: MenuVariant[] = [
  // ── 김치찌개 기본 팩에서 파생 ─────────────────────
  {
    id: "mv-pork-belly-kimchi-stew",
    slug: "pork-belly-kimchi-stew",
    name: "삼겹살 김치찌개",
    type: "ADDON_PLUS",
    baseProductId: "bp-kimchi-stew",
    basePackQuantity: 0.5,
    tagline: "두툼한 삼겹살로 기름진 감칠맛을 더한 김치찌개",
    description: "김치찌개 기본 팩에 찌개용 삼겹살과 두부, 대파를 더했습니다. 삼겹살을 먼저 볶아 기름을 내는 것이 핵심입니다.",
    ingredients: [
      { ingredientId: "ing-pork-belly", quantity: 80, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-tofu", quantity: 60, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-green-onion", quantity: 15, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "고기 볶기", detail: "뚝배기에 삼겹살을 넣고 중불에서 2분간 볶아 기름을 냅니다.", minutes: 2 },
      { order: 2, title: "기본 팩 넣기", detail: "김치찌개 팩 1/2(1인분)과 물 250ml를 넣고 센 불로 끓입니다.", minutes: 3 },
      { order: 3, title: "두부 넣고 끓이기", detail: "끓어오르면 두부를 넣고 중불에서 6분간 끓입니다.", minutes: 6 },
      { order: 4, title: "마무리", detail: "대파를 올리고 30초 더 끓여 제공합니다.", minutes: 1 },
    ],
    plating: stewPlating("삼겹살이 국물 위로 보이도록 정리합니다."),
    verification: { status: "VERIFIED", checkedAt: "2026-11-20", method: "테스트 키친 3회 조리", note: "조리 시간·염도 기준 충족 (샘플 기록)" },
    tags: ["찌개", "점심", "인기"],
  },
  {
    id: "mv-pork-neck-kimchi-stew",
    slug: "pork-neck-kimchi-stew",
    name: "목살 김치찌개",
    type: "ADDON_PLUS",
    baseProductId: "bp-kimchi-stew",
    basePackQuantity: 0.5,
    tagline: "담백하고 씹는 맛이 좋은 목살 김치찌개",
    description: "기름기가 적은 목살을 넣어 국물이 깔끔합니다. 청양고추로 칼칼함을 더했습니다.",
    ingredients: [
      { ingredientId: "ing-pork-neck", quantity: 90, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-tofu", quantity: 60, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-cheongyang", quantity: 5, unit: "g", role: "SEASONING" },
      { ingredientId: "ing-green-onion", quantity: 15, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "고기 볶기", detail: "목살을 한입 크기로 썰어 뚝배기에서 2분간 볶습니다.", minutes: 2 },
      { order: 2, title: "기본 팩 넣기", detail: "김치찌개 팩 1/2과 물 250ml를 넣고 끓입니다.", minutes: 3 },
      { order: 3, title: "끓이기", detail: "두부와 청양고추를 넣고 중불에서 6분간 끓입니다.", minutes: 6 },
      { order: 4, title: "마무리", detail: "대파를 올려 제공합니다.", minutes: 1 },
    ],
    plating: stewPlating("목살은 결 방향이 보이도록 위에 올립니다."),
    verification: null,
    tags: ["찌개", "점심"],
  },
  {
    id: "mv-saury-kimchi-stew",
    slug: "saury-kimchi-stew",
    name: "꽁치 김치찌개",
    type: "ADDON_PLUS",
    baseProductId: "bp-kimchi-stew",
    basePackQuantity: 0.5,
    tagline: "꽁치 통조림으로 깊은 국물을 낸 생선 김치찌개",
    description: "꽁치 통조림을 국물째 넣어 감칠맛을 끌어올렸습니다. 고기 김치찌개와 다른 선택지를 원하는 매장에 적합합니다.",
    ingredients: [
      { ingredientId: "ing-saury", quantity: 200, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-onion", quantity: 30, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-green-onion", quantity: 15, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "기본 팩 끓이기", detail: "김치찌개 팩 1/2과 물 200ml, 양파를 넣고 끓입니다.", minutes: 3 },
      { order: 2, title: "꽁치 넣기", detail: "꽁치를 국물째 넣고 살이 부서지지 않게 중약불에서 7분간 끓입니다.", minutes: 7 },
      { order: 3, title: "마무리", detail: "대파를 올려 제공합니다.", minutes: 1 },
    ],
    plating: stewPlating("꽁치는 모양이 유지되도록 국자로 조심스럽게 옮깁니다."),
    verification: null,
    tags: ["찌개", "생선"],
  },

  // ── 된장찌개 기본 팩에서 파생 ─────────────────────
  {
    id: "mv-chadol-doenjang-rice",
    slug: "chadol-doenjang-sulbap",
    name: "차돌 된장술밥",
    type: "ADDON_PLUS",
    baseProductId: "bp-doenjang-stew",
    basePackQuantity: 0.5,
    tagline: "차돌박이와 밥을 함께 끓여낸 든든한 한 그릇",
    description: "된장찌개 기본 팩에 차돌박이와 공기밥을 넣고 졸이듯 끓인 술밥입니다. 점심 단품이나 안주 메뉴로 활용합니다.",
    ingredients: [
      { ingredientId: "ing-chadol", quantity: 70, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-rice", quantity: 1, unit: "ea", role: "SUB_ADDON" },
      { ingredientId: "ing-cheongyang", quantity: 5, unit: "g", role: "SEASONING" },
      { ingredientId: "ing-green-onion", quantity: 10, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "차돌 볶기", detail: "뚝배기에 차돌박이를 넣고 센 불에서 1분간 볶습니다.", minutes: 1 },
      { order: 2, title: "기본 팩 넣기", detail: "된장찌개 팩 1/2과 물 200ml를 넣고 끓입니다.", minutes: 3 },
      { order: 3, title: "밥 넣고 졸이기", detail: "공기밥과 청양고추를 넣고 중불에서 저어가며 5분간 졸입니다.", minutes: 5 },
      { order: 4, title: "마무리", detail: "대파를 올려 제공합니다.", minutes: 1 },
    ],
    plating: {
      summary: "넓은 뚝배기에 담고 차돌박이를 위로 펼쳐 올립니다.",
      tips: ["국물이 자작할 때 불을 끕니다.", "개인 앞접시와 숟가락을 함께 제공합니다."],
      tableware: [
        { name: "넓은 뚝배기 (18cm)", note: "졸이는 메뉴라 바닥 면적이 넓은 것" },
        { name: "앞접시", note: "무광 화이트" },
      ],
    },
    verification: { status: "VERIFIED", checkedAt: "2026-11-27", method: "테스트 키친 3회 조리", note: "밥 퍼짐 정도 기준 충족 (샘플 기록)" },
    tags: ["밥", "안주", "인기"],
  },
  {
    id: "mv-usamgyeop-doenjang-stew",
    slug: "usamgyeop-doenjang-stew",
    name: "우삼겹 된장찌개",
    type: "ADDON_PLUS",
    baseProductId: "bp-doenjang-stew",
    basePackQuantity: 0.5,
    tagline: "우삼겹의 고소한 기름이 배어든 된장찌개",
    description: "된장찌개 기본 팩에 우삼겹과 두부, 애호박을 더해 건더기를 풍성하게 했습니다.",
    ingredients: [
      { ingredientId: "ing-usamgyeop", quantity: 70, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-tofu", quantity: 60, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-zucchini", quantity: 30, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-green-onion", quantity: 10, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "기본 팩 끓이기", detail: "된장찌개 팩 1/2과 물 250ml를 넣고 끓입니다.", minutes: 3 },
      { order: 2, title: "건더기 넣기", detail: "두부와 애호박을 넣고 3분간 끓입니다.", minutes: 3 },
      { order: 3, title: "우삼겹 넣기", detail: "우삼겹을 펼쳐 넣고 2분간 더 끓입니다.", minutes: 2 },
      { order: 4, title: "마무리", detail: "대파를 올려 제공합니다.", minutes: 1 },
    ],
    plating: stewPlating("우삼겹은 마지막에 넣어 부드러운 식감을 유지합니다."),
    verification: null,
    tags: ["찌개", "점심"],
  },

  // ── 두루치기 양념 팩에서 파생 ─────────────────────
  {
    id: "mv-pork-belly-duruchigi",
    slug: "pork-belly-duruchigi",
    name: "삼겹 두루치기",
    type: "ADDON_PLUS",
    baseProductId: "bp-duruchigi",
    basePackQuantity: 0.5,
    tagline: "삼겹살을 매콤한 양념에 볶아낸 두루치기",
    description: "두루치기 양념 팩에 삼겹살과 양파, 대파를 더해 센 불에 볶아냅니다. 식사·안주 모두 가능한 메뉴입니다.",
    ingredients: [
      { ingredientId: "ing-pork-belly", quantity: 150, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-onion", quantity: 40, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-green-onion", quantity: 20, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-sesame", quantity: 2, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "고기 볶기", detail: "달군 팬에 삼겹살을 넣고 센 불에서 3분간 볶습니다.", minutes: 3 },
      { order: 2, title: "양념 팩 넣기", detail: "두루치기 양념 팩 1/2과 양파를 넣고 3분간 볶습니다.", minutes: 3 },
      { order: 3, title: "마무리", detail: "대파를 넣고 1분 볶은 뒤 통깨를 뿌립니다.", minutes: 1 },
    ],
    plating: {
      summary: "무쇠 철판에 담아 지글거리는 상태로 제공합니다.",
      tips: ["철판은 미리 예열합니다.", "상추·쌈장을 곁들이면 객단가를 높일 수 있습니다."],
      tableware: [
        { name: "무쇠 철판 (타원형)", note: "나무 받침 포함" },
        { name: "쌈 채소 바구니", note: "선택" },
      ],
    },
    verification: { status: "VERIFIED", checkedAt: "2026-12-02", method: "테스트 키친 3회 조리", note: "고기 익힘·양념 농도 기준 충족 (샘플 기록)" },
    tags: ["볶음", "안주", "인기"],
  },
  {
    id: "mv-pork-neck-duruchigi",
    slug: "pork-neck-duruchigi",
    name: "목살 두루치기",
    type: "ADDON_PLUS",
    baseProductId: "bp-duruchigi",
    basePackQuantity: 0.5,
    tagline: "담백한 목살로 만든 두루치기",
    description: "기름기가 적은 목살을 사용해 점심 식사 메뉴로 부담이 적습니다.",
    ingredients: [
      { ingredientId: "ing-pork-neck", quantity: 150, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-onion", quantity: 40, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-green-onion", quantity: 20, unit: "g", role: "SUB_ADDON" },
    ],
    steps: [
      { order: 1, title: "고기 볶기", detail: "목살을 센 불에서 3분간 볶습니다.", minutes: 3 },
      { order: 2, title: "양념 팩 넣기", detail: "양념 팩 1/2과 양파를 넣고 3분간 볶습니다.", minutes: 3 },
      { order: 3, title: "마무리", detail: "대파를 넣고 1분 더 볶습니다.", minutes: 1 },
    ],
    plating: {
      summary: "무쇠 철판 또는 넓은 접시에 담아 제공합니다.",
      tips: ["점심에는 공기밥 포함 세트로 구성합니다."],
      tableware: [{ name: "무쇠 철판 (타원형)", note: "나무 받침 포함" }],
    },
    verification: null,
    tags: ["볶음", "점심"],
  },

  // ── 볶음김치 기본 팩에서 파생 ─────────────────────
  {
    id: "mv-tofu-kimchi",
    slug: "tofu-kimchi",
    name: "두부김치",
    type: "ADDON_PLUS",
    baseProductId: "bp-stir-kimchi",
    basePackQuantity: 0.5,
    tagline: "따뜻한 두부와 돼지고기 볶음김치",
    description: "볶음김치 팩에 삼겹살을 함께 볶고, 데친 두부를 곁들인 안주 메뉴입니다.",
    ingredients: [
      { ingredientId: "ing-tofu", quantity: 200, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-pork-belly", quantity: 60, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-sesame-oil", quantity: 3, unit: "ml", role: "SEASONING" },
      { ingredientId: "ing-sesame", quantity: 1, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "두부 데치기", detail: "두부를 1.5cm 두께로 썰어 끓는 물에 2분간 데칩니다.", minutes: 2 },
      { order: 2, title: "고기 볶기", detail: "팬에 삼겹살을 2분간 볶습니다.", minutes: 2 },
      { order: 3, title: "볶음김치 넣기", detail: "볶음김치 팩 1/2을 넣고 2분간 함께 볶습니다.", minutes: 2 },
      { order: 4, title: "마무리", detail: "참기름과 통깨를 뿌립니다.", minutes: 1 },
    ],
    plating: {
      summary: "긴 접시 가장자리에 두부를 두르고 가운데 볶음김치를 올립니다.",
      tips: ["두부는 물기를 빼고 담아야 접시가 깔끔합니다."],
      tableware: [{ name: "직사각 도자기 접시 (30cm)", note: "진한 톤의 유약 접시 권장" }],
    },
    verification: null,
    tags: ["안주"],
  },

  // ── 로제 파스타 소스 팩에서 파생 ─────────────────────
  {
    id: "mv-shrimp-rose-pasta",
    slug: "shrimp-rose-pasta",
    name: "새우 로제 파스타",
    type: "ADDON_PLUS",
    baseProductId: "bp-rose-sauce",
    basePackQuantity: 0.5,
    tagline: "통통한 새우와 부드러운 로제 소스",
    description: "로제 파스타 소스 팩에 새우살과 편마늘을 더한 파스타입니다.",
    ingredients: [
      { ingredientId: "ing-spaghetti", quantity: 100, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-shrimp", quantity: 70, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-garlic-slice", quantity: 8, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-parsley", quantity: 0.5, unit: "g", role: "GARNISH" },
    ],
    steps: [
      { order: 1, title: "면 삶기", detail: "끓는 소금물에 스파게티면을 8분간 삶습니다.", minutes: 8 },
      { order: 2, title: "새우 볶기", detail: "팬에 편마늘과 새우를 넣고 2분간 볶습니다.", minutes: 2 },
      { order: 3, title: "소스와 버무리기", detail: "로제 소스 팩 1/2과 면을 넣고 1분간 버무립니다.", minutes: 1 },
      { order: 4, title: "마무리", detail: "접시에 담고 파슬리를 뿌립니다.", minutes: 1 },
    ],
    plating: {
      summary: "집게로 면을 돌려 담아 높이를 만들고 새우를 위에 올립니다.",
      tips: ["접시 테두리에 묻은 소스는 닦아냅니다."],
      tableware: [{ name: "림 파스타 볼 (26cm)", note: "아이보리 또는 웜그레이" }],
    },
    verification: { status: "IN_REVIEW", checkedAt: "2026-12-08", method: "테스트 키친 1차 조리", note: "면 삶는 시간 재확인 중 (샘플 기록)" },
    tags: ["양식", "파스타"],
  },
  {
    id: "mv-bacon-rose-pasta",
    slug: "bacon-rose-pasta",
    name: "베이컨 로제 파스타",
    type: "ADDON_PLUS",
    baseProductId: "bp-rose-sauce",
    basePackQuantity: 0.5,
    tagline: "짭조름한 베이컨이 어우러진 로제 파스타",
    description: "베이컨을 바삭하게 구워 로제 소스의 단맛과 균형을 맞췄습니다.",
    ingredients: [
      { ingredientId: "ing-spaghetti", quantity: 100, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-bacon", quantity: 50, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-onion", quantity: 30, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-pepper", quantity: 0.5, unit: "g", role: "SEASONING" },
    ],
    steps: [
      { order: 1, title: "면 삶기", detail: "끓는 소금물에 스파게티면을 8분간 삶습니다.", minutes: 8 },
      { order: 2, title: "베이컨 굽기", detail: "베이컨과 양파를 팬에서 3분간 굽습니다.", minutes: 3 },
      { order: 3, title: "소스와 버무리기", detail: "로제 소스 팩 1/2과 면을 넣고 1분간 버무립니다.", minutes: 1 },
    ],
    plating: {
      summary: "면을 돌려 담고 베이컨을 위에 올린 뒤 후추를 뿌립니다.",
      tips: [],
      tableware: [{ name: "림 파스타 볼 (26cm)", note: "아이보리 또는 웜그레이" }],
    },
    verification: null,
    tags: ["양식", "파스타"],
  },

  // ── 짜장 소스 팩에서 파생 ─────────────────────
  {
    id: "mv-pork-jjajang-rice",
    slug: "pork-jjajang-rice",
    name: "목살 짜장덮밥",
    type: "ADDON_PLUS",
    baseProductId: "bp-jjajang",
    basePackQuantity: 0.5,
    tagline: "큼직한 목살을 볶아 올린 짜장덮밥",
    description: "짜장 소스 팩에 목살과 양파를 볶아 더하고 공기밥 위에 올렸습니다.",
    ingredients: [
      { ingredientId: "ing-pork-neck", quantity: 70, unit: "g", role: "MAIN_ADDON" },
      { ingredientId: "ing-onion", quantity: 40, unit: "g", role: "SUB_ADDON" },
      { ingredientId: "ing-rice", quantity: 1, unit: "ea", role: "SUB_ADDON" },
    ],
    steps: [
      { order: 1, title: "고기·양파 볶기", detail: "목살과 양파를 센 불에서 3분간 볶습니다.", minutes: 3 },
      { order: 2, title: "소스 넣기", detail: "짜장 소스 팩 1/2과 물 30ml를 넣고 2분간 데웁니다.", minutes: 2 },
      { order: 3, title: "담기", detail: "공기밥을 접시에 담고 소스를 올립니다.", minutes: 1 },
    ],
    plating: {
      summary: "넓은 접시 한쪽에 밥을 두고 반대편에 짜장을 부어 담습니다.",
      tips: ["단무지·양파 춘장 곁들임을 권장합니다."],
      tableware: [{ name: "덮밥 접시 (24cm)", note: "깊이가 있는 것" }],
    },
    verification: null,
    tags: ["덮밥", "점심"],
  },

  // ── EASY PACK (원팩 — 추가 재료 없음) ─────────────────────
  {
    id: "mv-easy-tteokbokki",
    slug: "microwave-tteokbokki",
    name: "전자레인지 국물떡볶이",
    type: "EASY_PACK",
    baseProductId: "ep-tteokbokki",
    basePackQuantity: 1,
    tagline: "용기째 4분, 조리 인력 없이 바로 제공",
    description: "별도 조리 도구 없이 전자레인지로 완성되는 1인분 국물떡볶이입니다.",
    ingredients: [],
    steps: [
      { order: 1, title: "데우기", detail: "뚜껑을 살짝 열고 전자레인지(700W)에서 4분 데웁니다.", minutes: 4 },
      { order: 2, title: "담기", detail: "한 번 저은 뒤 그릇에 옮겨 담습니다.", minutes: 1 },
    ],
    plating: {
      summary: "오목한 볼에 국물과 함께 담습니다.",
      tips: ["삶은 계란 1/2을 올리면 사진이 좋아집니다. (선택)"],
      tableware: [{ name: "오목 볼 (18cm)", note: "국물 메뉴용" }],
    },
    verification: { status: "VERIFIED", checkedAt: "2026-11-15", method: "전자레인지 출력별 조리 테스트", note: "700W·1000W 조리 시간 확인 (샘플 기록)" },
    tags: ["분식", "간편"],
  },
  {
    id: "mv-easy-tonkatsu",
    slug: "pork-loin-tonkatsu",
    name: "등심 돈까스",
    type: "EASY_PACK",
    baseProductId: "ep-tonkatsu",
    basePackQuantity: 1,
    tagline: "튀기기만 하면 바삭한 정식 돈까스",
    description: "해동 없이 바로 튀기는 냉동 등심 돈까스입니다.",
    ingredients: [],
    steps: [
      { order: 1, title: "예열", detail: "기름을 170℃로 예열합니다.", minutes: 1 },
      { order: 2, title: "튀기기", detail: "냉동 상태 그대로 5분간 튀깁니다.", minutes: 5 },
      { order: 3, title: "레스팅·썰기", detail: "1분간 기름을 빼고 2cm 폭으로 썹니다.", minutes: 1 },
    ],
    plating: {
      summary: "망 위에 올려 눅눅해지지 않게 제공합니다.",
      tips: ["양배추 채와 소스를 곁들입니다."],
      tableware: [{ name: "돈까스 망 접시", note: "스테인리스 망 포함" }],
    },
    verification: null,
    tags: ["튀김", "간편"],
  },
  {
    id: "mv-easy-yukgaejang",
    slug: "beef-yukgaejang",
    name: "소고기 육개장",
    type: "EASY_PACK",
    baseProductId: "ep-yukgaejang",
    basePackQuantity: 1,
    tagline: "냄비에 붓고 끓이기만 하는 1인분 육개장",
    description: "물을 추가하지 않고 그대로 끓이는 1인분 육개장입니다.",
    ingredients: [],
    steps: [
      { order: 1, title: "끓이기", detail: "냄비 또는 뚝배기에 내용물을 붓고 끓입니다.", minutes: 5 },
      { order: 2, title: "마무리", detail: "끓어오른 뒤 3분간 더 끓여 제공합니다.", minutes: 3 },
    ],
    plating: {
      summary: "뚝배기에 담아 끓는 상태로 제공합니다.",
      tips: [],
      tableware: [{ name: "1인 뚝배기 (16cm)", note: "보온 유지" }],
    },
    verification: null,
    tags: ["국", "간편"],
  },
  {
    id: "mv-easy-kimchi-fried-rice",
    slug: "cheese-kimchi-fried-rice",
    name: "치즈 김치볶음밥",
    type: "EASY_PACK",
    baseProductId: "ep-kimchi-fried-rice",
    basePackQuantity: 1,
    tagline: "팬에 데우고 치즈만 녹이면 완성",
    description: "볶아서 급속 냉동한 김치볶음밥에 모짜렐라 치즈가 함께 들어 있습니다.",
    ingredients: [],
    steps: [
      { order: 1, title: "볶기", detail: "달군 팬에 볶음밥을 넣고 중불에서 4분 볶습니다.", minutes: 4 },
      { order: 2, title: "치즈 녹이기", detail: "치즈를 올리고 뚜껑을 덮어 1분간 녹입니다.", minutes: 1 },
    ],
    plating: {
      summary: "무쇠 팬째 제공하거나 원형 접시에 둥글게 담습니다.",
      tips: [],
      tableware: [{ name: "미니 무쇠 팬 (16cm)", note: "나무 받침 포함" }],
    },
    verification: null,
    tags: ["밥", "간편"],
  },
];

/** 홈 화면 큐레이션 (샘플). 실제로는 주문·조회 통계 기반으로 서버에서 제공 예정 */
export const homeCuration = {
  popular: [
    "mv-pork-belly-kimchi-stew",
    "mv-pork-belly-duruchigi",
    "mv-chadol-doenjang-rice",
    "mv-easy-tteokbokki",
  ],
  /** ADDON PLUS 대표 예시: 하나의 기본 팩에서 여러 메뉴가 파생되는 구조 */
  featuredBasePackId: "bp-kimchi-stew",
  recommended: [
    { menuId: "mv-tofu-kimchi", reason: "저녁 안주 메뉴 확장" },
    { menuId: "mv-usamgyeop-doenjang-stew", reason: "점심 찌개 라인업 추가" },
    { menuId: "mv-pork-jjajang-rice", reason: "조리 6분, 회전율 높은 덮밥" },
    { menuId: "mv-easy-tonkatsu", reason: "조리 인력 부담이 적은 튀김 메뉴" },
  ],
};
