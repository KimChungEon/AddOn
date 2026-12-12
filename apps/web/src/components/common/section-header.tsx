import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  eyebrow?: string;
  id?: string;
}

export function SectionHeader({ title, description, href, linkLabel = "전체 보기", eyebrow, id }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-olive">{eyebrow}</p>}
        <h2 id={id} className="text-[19px] font-bold leading-snug text-foreground md:text-[22px]">{title}</h2>
        {description && <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="-mr-2 flex h-10 shrink-0 items-center gap-0.5 rounded-full px-2 text-[13px] font-medium text-muted-foreground hover:text-foreground"
        >
          {linkLabel}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
