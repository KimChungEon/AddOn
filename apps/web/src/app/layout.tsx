import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/app-header";
import { BottomNav, BottomNavView } from "@/components/layout/bottom-nav";
import { StoreHydrator } from "@/stores/store-hydrator";
import "./globals.css";

const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "ADDON — 사장님을 위한 메뉴 개발 플랫폼", template: "%s · ADDON" },
  description: "검증된 기본 팩에 재료를 더해 새로운 메뉴를 개발하고, 조리법과 예상 원가를 확인하세요.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf7f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body className="min-h-dvh">
        <StoreHydrator />
        <AppHeader />
        <div className="pb-24 md:pb-12">{children}</div>
        <Suspense fallback={<BottomNavView />}>
          <BottomNav />
        </Suspense>
      </body>
    </html>
  );
}
