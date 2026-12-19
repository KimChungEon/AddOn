"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const today = () => new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "long" }).format(new Date());

/** 날짜 + 큰 제목 + 한 줄 설명. 날짜는 사용자 기기 기준이라 브라우저에서만 표시 */
export function TodayHeading({ title, description }: { title: string; description: string }) {
  const date = useSyncExternalStore(noop, today, () => null);
  return (
    <div>
      <p className="h-5 text-[14px] font-medium text-app-sub">{date}</p>
      <h1 className="mt-1.5 text-[26px] font-bold leading-tight tracking-[-0.02em] text-app-ink">{title}</h1>
      <p className="mt-1.5 text-[15px] text-app-sub">{description}</p>
    </div>
  );
}
