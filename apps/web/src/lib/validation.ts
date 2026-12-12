/** 전화번호: 숫자만 9~11자리, 0으로 시작 (02-000-0000, 010-0000-0000 등) */
export function isPhoneNumber(input: string): boolean {
  return /^0\d{8,10}$/.test(input.replace(/[\s-]/g, ""));
}

export function isEmail(input: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.trim());
}

export type Errors<K extends string> = Partial<Record<K, string>>;

export const hasErrors = (e: Record<string, string | undefined>) => Object.values(e).some(Boolean);
