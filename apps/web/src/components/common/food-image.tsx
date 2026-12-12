import Image from "next/image";
import { CookingPot, Flame, Microwave, Soup, Utensils, Wheat, type LucideIcon } from "lucide-react";
import type { CookMethod } from "@addon/domain";
import { cn } from "@/lib/utils";

/** 조리 방식별 웜톤 플레이스홀더 배경 (실제 사진이 없을 때) */
const TONE: Record<CookMethod, { bg: string; icon: LucideIcon }> = {
  BOIL: { bg: "from-[#efe2cf] to-[#e2cdb0]", icon: Soup },
  STIR_FRY: { bg: "from-[#f0dccb] to-[#dfc0a6]", icon: CookingPot },
  PASTA: { bg: "from-[#f3e3d8] to-[#e6cbbb]", icon: Wheat },
  FRY: { bg: "from-[#f2e6c9] to-[#e3d0a2]", icon: Flame },
  MICROWAVE: { bg: "from-[#efe0d2] to-[#e0c8b4]", icon: Microwave },
  REHEAT: { bg: "from-[#ede3d1] to-[#dccdb2]", icon: Utensils },
};

interface FoodImageProps {
  name: string;
  cookMethod: CookMethod;
  src?: string;
  className?: string;
  /** 플레이스홀더 안에 메뉴명을 보여줄지 */
  showLabel?: boolean;
  sizes?: string;
}

/**
 * 음식 사진 영역. src 가 있으면 실제 이미지, 없으면 "이미지 준비 중" 플레이스홀더.
 * 실제 상품 사진처럼 오해되지 않도록 스톡 이미지는 사용하지 않는다.
 */
export function FoodImage({ name, cookMethod, src, className, showLabel = true, sizes = "100vw" }: FoodImageProps) {
  if (src) {
    return (
      <div className={cn("relative overflow-hidden bg-beige", className)}>
        <Image src={src} alt={name} fill sizes={sizes} className="object-cover" />
      </div>
    );
  }
  const tone = TONE[cookMethod];
  const Icon = tone.icon;
  return (
    <div
      role="img"
      aria-label={`${name} 이미지 준비 중`}
      className={cn("relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br", tone.bg, className)}
    >
      <Icon className="size-9 text-brown/35" strokeWidth={1.3} aria-hidden />
      {showLabel && (
        <span className="mt-2 px-4 text-center text-[13px] font-medium text-brown/60">{name}</span>
      )}
      <span className="absolute bottom-2 right-2.5 text-[10px] tracking-wide text-brown/45">이미지 준비 중</span>
    </div>
  );
}
