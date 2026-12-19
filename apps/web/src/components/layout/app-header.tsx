import { Suspense } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { CartButton } from "./cart-button";
import { DesktopNav, DesktopNavView } from "./desktop-nav";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:h-16 md:px-8">
        <Link href="/" aria-label="ADDON 홈" className="flex items-center py-2">
          <Wordmark />
        </Link>

        <Suspense fallback={<DesktopNavView />}>
          <DesktopNav />
        </Suspense>

        <div className="-mr-2 flex items-center">
          <CartButton />
        </div>
      </div>
    </header>
  );
}
