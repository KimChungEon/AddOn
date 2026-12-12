import { Bookmark, CirclePlus, House, LayoutGrid, UserRound, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** 이 경로들로 시작하면 활성화 */
  match: string[];
  emphasis?: boolean;
}

/** 하단 네비게이션 (모바일) · 상단 네비게이션 (데스크톱) 공용 */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "홈", icon: House, match: ["/"] },
  { href: "/menus", label: "메뉴", icon: LayoutGrid, match: ["/menus", "/packs", "/easy-pack"] },
  { href: "/addon-plus", label: "메뉴 만들기", icon: CirclePlus, match: ["/addon-plus"], emphasis: true },
  { href: "/my-menus", label: "내 메뉴", icon: Bookmark, match: ["/my-menus"] },
  { href: "/mypage", label: "마이", icon: UserRound, match: ["/mypage"] },
];

export function isActive(pathname: string, item: NavItem): boolean {
  return item.match.some((m) => (m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`)));
}
