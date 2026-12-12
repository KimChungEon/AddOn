import Link from "next/link";
import { ChevronLeft, Info } from "lucide-react";
import { cn } from "@/lib/utils";

/** 마이페이지 하위 화면 공용 머리말 */
export function SubPageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <header className="mb-5">
      <Link href="/mypage" className="-ml-1 inline-flex h-10 items-center gap-0.5 text-[13px] text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden />
        마이페이지
      </Link>
      <h1 className="mt-1 text-[24px] font-bold text-foreground md:text-[28px]">{title}</h1>
      {description && <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{description}</p>}
    </header>
  );
}

export function LocalOnlyNote({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-start gap-1.5 text-[12px] leading-relaxed text-muted-foreground", className)}>
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      로그인 연동 전이라 수정한 정보는 이 기기의 브라우저에만 저장됩니다.
    </p>
  );
}

export function Card({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl bg-card p-5 shadow-soft ring-1 ring-border/60 md:p-6", className)}>
      {title && <h2 className="mb-4 text-[16px] font-bold text-foreground">{title}</h2>}
      {children}
    </section>
  );
}

interface TextFieldProps extends Omit<React.ComponentProps<"input">, "onChange" | "value"> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
}

export function TextField({ label, value, onChange, error, hint, id, required, className, ...rest }: TextFieldProps) {
  const fieldId = id ?? `f-${label}`;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={fieldId} className="mb-1.5 block text-[13px] font-medium text-foreground">
        {label}
        {required && <span className="ml-0.5 text-brown" aria-hidden>*</span>}
      </label>
      <input
        id={fieldId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "h-12 w-full rounded-xl bg-background px-3.5 text-[15px] text-foreground outline-none ring-1 transition-shadow placeholder:text-muted-foreground/70 focus:ring-2",
          error ? "ring-destructive focus:ring-destructive" : "ring-border focus:ring-forest",
        )}
        {...rest}
      />
      {error ? (
        <p id={`${fieldId}-error`} className="mt-1 text-[12px] text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${fieldId}-hint`} className="mt-1 text-[12px] text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
    >
      <span>
        <span className="block text-[15px] font-medium text-foreground">{label}</span>
        {description && <span className="block text-[12px] text-muted-foreground">{description}</span>}
      </span>
      <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-forest" : "bg-border")}>
        <span
          className={cn(
            "absolute top-1 size-5 rounded-full bg-card shadow-sm transition-transform",
            checked ? "translate-x-6" : "translate-x-1",
          )}
        />
      </span>
    </button>
  );
}

export function SaveButton({ saved, children = "저장" }: { saved: boolean; children?: React.ReactNode }) {
  return (
    <div className="mt-6 flex items-center gap-3">
      <button type="submit" className="h-12 flex-1 rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90 md:max-w-xs">
        {children}
      </button>
      {saved && (
        <p role="status" className="text-[13px] font-medium text-forest">
          저장했습니다
        </p>
      )}
    </div>
  );
}
