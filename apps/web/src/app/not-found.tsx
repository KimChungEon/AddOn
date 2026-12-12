import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 pt-24 text-center">
      <p className="tabular text-[13px] font-semibold tracking-[0.14em] text-olive">404</p>
      <h1 className="mt-2 text-[22px] font-bold text-foreground">페이지를 찾을 수 없습니다</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        주소가 바뀌었거나 더 이상 제공되지 않는 메뉴·상품일 수 있습니다.
      </p>
      <div className="mt-8 grid w-full grid-cols-2 gap-2.5">
        <Button asChild variant="outline" className="h-11 rounded-xl bg-card">
          <Link href="/">홈으로</Link>
        </Button>
        <Button asChild className="h-11 rounded-xl">
          <Link href="/menus">메뉴 탐색</Link>
        </Button>
      </div>
    </main>
  );
}
