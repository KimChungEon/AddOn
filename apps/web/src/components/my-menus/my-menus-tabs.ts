/** 서버·클라이언트 공용 ("use client" 모듈의 값은 서버 컴포넌트에서 쓸 수 없음) */
export type MyMenusTab = "saved" | "custom" | "recent" | "ordered";

export const MY_MENUS_TABS: { value: MyMenusTab; label: string }[] = [
  { value: "saved", label: "저장한 메뉴" },
  { value: "custom", label: "직접 구성" },
  { value: "recent", label: "최근 확인" },
  { value: "ordered", label: "도입 메뉴" },
];
