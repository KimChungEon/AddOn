import { cn } from "@/lib/utils";

/**
 * ADDON 워드마크 — 임시 텍스트 로고.
 * 기존 ADDON 로고 파일을 받으면 이 컴포넌트 내부만 <Image src="/logo.svg" …/> 로 교체한다.
 * (새로운 로고·심볼을 임의로 만들지 않는다)
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-[1.375rem] font-bold leading-none tracking-[0.18em] text-forest", className)}>
      ADDON
    </span>
  );
}
