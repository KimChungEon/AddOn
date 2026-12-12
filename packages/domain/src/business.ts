/**
 * 사업자등록번호 (10자리) — 형식·검증번호 확인만 한다.
 * 실제 사업자 상태(계속·휴업·폐업) 확인은 국세청 조회 연동이 필요하며, 이 함수로 대신할 수 없다.
 *
 * 검증번호: 앞 9자리에 가중치 1,3,7,1,3,7,1,3,5 를 곱해 더하고,
 *          9번째 자리 × 5 의 십의 자리를 더한 합 S 에 대해 (10 − S mod 10) mod 10 = 10번째 자리
 */
const WEIGHTS = [1, 3, 7, 1, 3, 7, 1, 3, 5] as const;

export function normalizeBusinessNumber(input: string): string {
  return input.replace(/\D/g, "");
}

export function isValidBusinessNumber(input: string): boolean {
  const d = normalizeBusinessNumber(input);
  if (!/^\d{10}$/.test(d)) return false;
  const n = [...d].map(Number);
  let sum = WEIGHTS.reduce((s, w, i) => s + w * n[i], 0);
  sum += Math.floor((n[8] * 5) / 10);
  return (10 - (sum % 10)) % 10 === n[9];
}

/** "1234567890" → "123-45-67890" (10자리가 아니면 입력 그대로) */
export function formatBusinessNumber(input: string): string {
  const d = normalizeBusinessNumber(input);
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}` : input;
}
