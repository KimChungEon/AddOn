"use client";

import { Minus, Plus } from "lucide-react";
import { formatQuantity } from "@/lib/format";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  unit: string;
  min: number;
  max: number;
  label: string;
  onChange: (direction: 1 | -1) => void;
  className?: string;
}

export function QuantityStepper({ value, unit, min, max, label, onChange, className }: QuantityStepperProps) {
  const btn =
    "flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground/40 disabled:hover:bg-transparent";
  return (
    <div
      role="group"
      aria-label={`${label} 사용량`}
      className={cn("inline-flex items-center rounded-full bg-card ring-1 ring-border", className)}
    >
      <button type="button" className={btn} onClick={() => onChange(-1)} disabled={value <= min} aria-label={`${label} 줄이기`}>
        <Minus className="size-4" aria-hidden />
      </button>
      <output aria-live="polite" className="tabular min-w-[56px] text-center text-[14px] font-semibold text-foreground">
        {formatQuantity(value, unit)}
      </output>
      <button type="button" className={btn} onClick={() => onChange(1)} disabled={value >= max} aria-label={`${label} 늘리기`}>
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
