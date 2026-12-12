"use client";

import { Check } from "lucide-react";
import { ingredientLineCost, unitPrice, type Ingredient, type PackAddonOption } from "@addon/domain";
import { formatUnitPrice, formatWon } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./quantity-stepper";

interface IngredientOptionProps {
  ingredient: Ingredient;
  option: PackAddonOption;
  /** 선택되어 있으면 1인분 사용량, 아니면 undefined */
  quantity: number | undefined;
  mode: "radio" | "checkbox";
  name: string;
  onSelect: () => void;
  onQuantity: (direction: 1 | -1) => void;
}

/** 재료 선택 행: 선택 컨트롤 + 단가 + (선택 시) 사용량 조절과 원가 */
export function IngredientOption({ ingredient, option, quantity, mode, name, onSelect, onQuantity }: IngredientOptionProps) {
  const selected = quantity !== undefined;
  const up = unitPrice(ingredient);
  const lineCost = selected ? ingredientLineCost(ingredient, quantity, option.unit) : 0;
  const locked = option.required;

  return (
    <div
      className={cn(
        "rounded-2xl ring-1 transition-colors",
        selected ? "bg-olive-soft/50 ring-olive/40" : "bg-card ring-border hover:ring-olive/30",
      )}
    >
      <label className={cn("flex items-center gap-3 p-3.5", locked ? "cursor-default" : "cursor-pointer")}>
        <input
          type={mode}
          name={name}
          checked={selected}
          disabled={locked}
          onChange={onSelect}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "flex size-5 shrink-0 items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-olive",
            mode === "radio" ? "rounded-full" : "rounded-md",
            selected ? "bg-olive text-primary-foreground ring-olive" : "bg-card ring-1 ring-input",
          )}
        >
          {selected && <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="text-[15px] font-semibold text-foreground">{ingredient.name}</span>
            {locked && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">필수</span>}
          </span>
          <span className="block truncate text-[12px] text-muted-foreground">
            {[ingredient.origin, ingredient.spec].filter(Boolean).join(" · ") || " "}
          </span>
        </span>
        <span className="tabular shrink-0 text-right text-[12px] text-muted-foreground">{formatUnitPrice(up.price, up.unit)}</span>
      </label>

      {selected && (
        <div className="flex items-center justify-between gap-3 border-t border-olive/20 px-3.5 py-2.5">
          <QuantityStepper
            value={quantity}
            unit={option.unit}
            min={option.min}
            max={option.max}
            label={ingredient.name}
            onChange={onQuantity}
          />
          <span className="tabular text-right text-[14px]">
            <span className="block text-[11px] text-muted-foreground">1인분 원가</span>
            <span className="font-bold text-foreground">{formatWon(lineCost)}</span>
          </span>
        </div>
      )}
    </div>
  );
}
