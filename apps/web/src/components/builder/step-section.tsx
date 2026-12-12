import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepSectionProps {
  step: number;
  title: string;
  description?: string;
  done?: boolean;
  optional?: boolean;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function StepSection({ step, title, description, done, optional, children, className, id }: StepSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`step-${step}`}
      className={cn("scroll-mt-20 rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60 md:p-6", className)}
    >
      <header className="mb-4 flex items-start gap-3">
        <span
          className={cn(
            "tabular flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
            done ? "bg-forest text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
          aria-hidden
        >
          {done ? <Check className="size-4" strokeWidth={2.5} /> : step}
        </span>
        <div className="min-w-0">
          <h2 id={`step-${step}`} className="text-[17px] font-bold leading-7 text-foreground">
            {title}
            {optional && <span className="ml-1.5 text-[12px] font-medium text-muted-foreground">선택</span>}
          </h2>
          {description && <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{description}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}
