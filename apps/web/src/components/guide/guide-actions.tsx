"use client";

import { ShoppingBag } from "lucide-react";
import type { BaseProduct, Ingredient, MenuIngredient, Supplier } from "@addon/domain";
import { MenuIntroSheet } from "@/components/cart/menu-intro-sheet";
import { SaveMenuButton } from "@/components/cart/save-menu-button";

interface GuideActionsProps {
  slug: string;
  menuName: string;
  pack: BaseProduct;
  basePackQuantity: number;
  ingredients: MenuIngredient[];
  ingredientInfo: Ingredient[];
  suppliers: Supplier[];
}

/** 완성 가이드 액션: 모바일은 하단 네비 위 고정, 데스크톱은 본문 안 */
export function GuideActions(props: GuideActionsProps) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[35] border-t border-border/80 bg-card px-5 py-2.5 backdrop-blur-md md:static md:mt-5 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
      <div className="mx-auto grid max-w-md grid-cols-[auto_1fr] gap-2.5 md:max-w-none">
        <SaveMenuButton slug={props.slug} name={props.menuName} />
        <MenuIntroSheet
          menuName={props.menuName}
          pack={props.pack}
          basePackQuantity={props.basePackQuantity}
          ingredients={props.ingredients}
          ingredientInfo={props.ingredientInfo}
          suppliers={props.suppliers}
          trigger={
            <button
              type="button"
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90"
            >
              <ShoppingBag className="size-[18px]" strokeWidth={1.8} aria-hidden />
              도입 상품 담기
            </button>
          }
        />
      </div>
    </div>
  );
}
