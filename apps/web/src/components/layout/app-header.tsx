import { Suspense } from "react";
import Link from "next/link";
import { Carrot } from "lucide-react";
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

        <div className="flex items-center gap-1">
          <Link
            href="/ingredients"
            className="flex h-11 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Carrot className="size-[18px]" strokeWidth={1.8} />
            <span className="text-[13px]">식자재</span>
          </Link>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
