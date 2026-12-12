/** 원화 표기: 3,450원 */
export function formatWon(value: number): string {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

/** 조리 시간 표기: 12분 */
export function formatMinutes(minutes: number): string {
  return `${minutes}분`;
}

/** 수량 표기: 80g, 3ml, 1개 */
export function formatQuantity(quantity: number, unit: string): string {
  const q = Number.isInteger(quantity) ? quantity.toLocaleString("ko-KR") : String(quantity);
  return unit === "ea" ? `${q}개` : `${q}${unit}`;
}

/** 원가율 표기: 34.5% */
export function formatPercent(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}

/** 기본 팩 사용량 표기: 0.5 → "1/2팩" */
export function formatPackFraction(quantity: number): string {
  if (quantity === 1) return "1팩";
  const denom = Math.round(1 / quantity);
  if (Math.abs(1 / denom - quantity) < 1e-9) return `1/${denom}팩`;
  return `${quantity}팩`;
}

/** 단가 표기: "100g당 1,400원" / "개당 650원" */
export function formatUnitPrice(pricePerBaseUnit: number, baseUnit: "g" | "ml" | "ea"): string {
  if (baseUnit === "ea") return `개당 ${formatWon(pricePerBaseUnit)}`;
  return `100${baseUnit}당 ${formatWon(pricePerBaseUnit * 100)}`;
}

const DATE_TIME = new Intl.DateTimeFormat("ko-KR", {
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Seoul",
});

/** "12월 12일 14:05" (한국 시간) */
export function formatDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}
