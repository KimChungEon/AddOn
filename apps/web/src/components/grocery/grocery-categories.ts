import type { GroceryCategory } from "@/lib/api";

/** 서버·클라이언트 공용 (아이콘은 클라이언트 컴포넌트에서 매핑) */
export const GROCERY_CATEGORIES: { value: GroceryCategory; label: string }[] = [
  { value: "vegetable", label: "채소" },
  { value: "seasoning", label: "양념" },
  { value: "other", label: "기타 식자재" },
  { value: "supply", label: "부자재" },
];
