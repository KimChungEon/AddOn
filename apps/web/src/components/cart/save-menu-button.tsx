"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSavedStore } from "@/stores/saved-store";
import { useStoresHydrated } from "@/stores/store-hydrator";

/** 등록 메뉴 저장(북마크) 토글 */
export function SaveMenuButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const hydrated = useStoresHydrated();
  const saved = useSavedStore((s) => s.savedMenus.some((m) => m.slug === slug));
  const toggle = useSavedStore((s) => s.toggleMenu);
  const isSaved = hydrated && saved;
  const Icon = isSaved ? BookmarkCheck : Bookmark;
  return (
    <button
      type="button"
      onClick={() => toggle({ slug, name })}
      aria-pressed={isSaved}
      disabled={!hydrated}
      className={cn(
        "flex h-12 items-center justify-center gap-1.5 rounded-xl px-4 text-[14px] font-medium ring-1 transition-colors",
        isSaved ? "bg-forest-soft text-forest ring-forest/40" : "bg-card text-foreground ring-border hover:bg-muted",
        className,
      )}
    >
      <Icon className="size-[18px]" strokeWidth={isSaved ? 2.2 : 1.8} aria-hidden />
      {isSaved ? "저장됨" : "메뉴 저장"}
    </button>
  );
}
