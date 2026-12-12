import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBusinessNumber, isValidBusinessNumber, normalizeBusinessNumber } from "./business";

test("검증번호 계산", () => {
  // 앞 9자리 123-45-6789 → S = 1+6+21+4+15+42+7+24+45 + ⌊9×5/10⌋(4) = 169 → (10−9)%10 = 1
  assert.equal(isValidBusinessNumber("123-45-67891"), true);
  assert.equal(isValidBusinessNumber("1234567891"), true);
  assert.equal(isValidBusinessNumber("123-45-67890"), false);
  assert.equal(isValidBusinessNumber("000-00-00000"), true); // 샘플용 자리표시 번호
});

test("자릿수 · 문자", () => {
  assert.equal(isValidBusinessNumber("123-45-6789"), false);
  assert.equal(isValidBusinessNumber("123-45-678911"), false);
  assert.equal(isValidBusinessNumber(""), false);
  assert.equal(normalizeBusinessNumber(" 123 45-6789 1 "), "1234567891");
});

test("표시 형식", () => {
  assert.equal(formatBusinessNumber("1234567891"), "123-45-67891");
  assert.equal(formatBusinessNumber("12345"), "12345");
});
