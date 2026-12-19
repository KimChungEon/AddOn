import Link from "next/link";
import type { ReactNode } from "react";

/** 흰 섹션 카드 — 제목 + 오른쪽 텍스트 링크 */
export function HomeSection({
  id,
  title,
  link,
  children,
}: {
  id: string;
  title: string;
  link?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-app-card border border-app-line bg-app-card px-5 pb-5 pt-[18px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={id} className="text-[17px] font-bold tracking-[-0.01em] text-app-ink">
          {title}
        </h2>
        {link && (
          <Link href={link.href} className="-mr-2 rounded-app-inner px-2 py-1.5 text-[14px] font-semibold text-app-ink hover:bg-app-bg">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
