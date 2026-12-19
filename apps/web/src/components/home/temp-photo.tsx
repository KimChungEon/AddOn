import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * 음식 사진. 임시 이미지면 사진 아래쪽에 "임시 이미지"를 항상 표시한다.
 * 사진이 없을 때는 빈 회색 박스 대신 메뉴명 첫 글자를 보여 준다.
 */
export function TempPhoto({
  src,
  name,
  size,
  temporary = true,
  className,
}: {
  src?: string;
  name: string;
  size: number;
  temporary?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-app-inner bg-app-tile", className)}
      style={{ width: size, height: size }}
    >
      {src ? (
        <>
          <Image src={src} alt={temporary ? `${name} (임시 이미지)` : name} fill sizes={`${size}px`} className="object-cover" />
          {temporary && (
            <span aria-hidden className="absolute inset-x-0 bottom-0 bg-black/55 py-[3px] text-center text-[9px] font-medium leading-none text-white">
              임시 이미지
            </span>
          )}
        </>
      ) : (
        <span role="img" aria-label={`${name} 사진 준비 중`} className="flex size-full items-center justify-center text-[20px] font-bold text-app-sub">
          {name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}
