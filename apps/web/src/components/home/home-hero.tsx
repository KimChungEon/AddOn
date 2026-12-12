import Form from "next/form";
import { Search } from "lucide-react";

export function HomeHero({ menuCount, basePackCount }: { menuCount: number; basePackCount: number }) {
  return (
    <section className="pt-6 md:pt-12">
      <p className="text-[13px] font-medium text-olive">사장님을 위한 메뉴 개발 플랫폼</p>
      <h1 className="mt-2 text-[26px] font-bold leading-[1.3] tracking-[-0.01em] text-foreground md:text-[34px]">
        검증된 기본 팩에
        <br />
        한 가지를 더해, 새 메뉴로.
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        기본 팩 {basePackCount}종으로 만드는 완성 메뉴 {menuCount}가지. 조리법과 예상 원가까지 한 번에 확인하세요.
      </p>

      <Form action="/menus" className="mt-5 md:max-w-xl">
        <label htmlFor="home-search" className="sr-only">
          메뉴 검색
        </label>
        <div className="flex h-[52px] items-center gap-2.5 rounded-2xl bg-card px-4 shadow-soft ring-1 ring-border focus-within:ring-2 focus-within:ring-olive/60">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            id="home-search"
            name="q"
            type="search"
            placeholder="김치찌개, 삼겹살, 파스타…"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground/70"
          />
        </div>
      </Form>
    </section>
  );
}
