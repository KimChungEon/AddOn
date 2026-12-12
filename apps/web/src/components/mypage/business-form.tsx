"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { formatBusinessNumber, isValidBusinessNumber, normalizeBusinessNumber } from "@addon/domain";
import type { AccountProfile, BusinessInfo } from "@/lib/api";
import { hasErrors, isEmail, type Errors } from "@/lib/validation";
import { useAccount } from "@/stores/account-store";
import { Card, SaveButton, TextField } from "./mypage-ui";

type Key = "companyName" | "ownerName" | "businessNumber" | "taxEmail";

function validate(b: BusinessInfo): Errors<Key> {
  return {
    companyName: b.companyName.trim() ? undefined : "상호를 입력해 주세요.",
    ownerName: b.ownerName.trim() ? undefined : "대표자명을 입력해 주세요.",
    businessNumber: !normalizeBusinessNumber(b.businessNumber)
      ? "사업자등록번호를 입력해 주세요."
      : isValidBusinessNumber(b.businessNumber)
        ? undefined
        : "사업자등록번호 10자리를 다시 확인해 주세요.",
    taxEmail: !b.taxEmail.trim() || isEmail(b.taxEmail) ? undefined : "이메일 형식을 확인해 주세요.",
  };
}

export function BusinessForm({ seed }: { seed: AccountProfile }) {
  const { profile, update } = useAccount(seed);
  const [draft, setDraft] = useState<BusinessInfo>({ ...profile.business, businessNumber: formatBusinessNumber(profile.business.businessNumber) });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [saved, setSaved] = useState(false);
  const set = (k: keyof BusinessInfo) => (v: string) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setSaved(false);
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const next = validate(draft);
        setErrors(next);
        if (hasErrors(next)) return;
        update((p) => ({
          ...p,
          business: { ...draft, businessNumber: normalizeBusinessNumber(draft.businessNumber), verification: p.business.verification },
        }));
        setDraft((d) => ({ ...d, businessNumber: formatBusinessNumber(d.businessNumber) }));
        setSaved(true);
      }}
      className="space-y-4"
    >
      <section className="flex gap-3 rounded-3xl bg-brown-soft p-5 text-brown">
        <ShieldAlert className="size-6 shrink-0" strokeWidth={1.7} aria-hidden />
        <div>
          <p className="text-[15px] font-semibold">사업자 인증 전</p>
          <p className="mt-1 text-[13px] leading-relaxed">
            국세청 사업자 상태 조회가 연동되면 인증됩니다. 지금은 번호의 <strong className="font-semibold">형식과 검증번호만</strong> 확인합니다.
            세금계산서 후불 결제는 인증 후 신청할 수 있습니다.
          </p>
        </div>
      </section>

      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="상호" required value={draft.companyName} onChange={set("companyName")} error={errors.companyName} autoComplete="organization" />
          <TextField label="대표자명" required value={draft.ownerName} onChange={set("ownerName")} error={errors.ownerName} autoComplete="name" />
          <TextField
            label="사업자등록번호"
            required
            value={draft.businessNumber}
            onChange={set("businessNumber")}
            onBlur={() => setDraft((d) => ({ ...d, businessNumber: formatBusinessNumber(d.businessNumber) }))}
            error={errors.businessNumber}
            hint="숫자 10자리 (예: 000-00-00000)"
            inputMode="numeric"
            maxLength={12}
          />
          <TextField
            label="세금계산서 수신 이메일"
            type="email"
            value={draft.taxEmail}
            onChange={set("taxEmail")}
            error={errors.taxEmail}
            autoComplete="email"
            inputMode="email"
          />
          <TextField label="업태" value={draft.businessType} onChange={set("businessType")} />
          <TextField label="종목" value={draft.businessItem} onChange={set("businessItem")} />
        </div>
        <SaveButton saved={saved} />
      </Card>
    </form>
  );
}
