"use client";

import { useState } from "react";
import type { AccountProfile, StoreInfo } from "@/lib/api";
import { hasErrors, isPhoneNumber, type Errors } from "@/lib/validation";
import { useAccount } from "@/stores/account-store";
import { Card, SaveButton, TextField } from "./mypage-ui";

type Draft = Omit<StoreInfo, "seats"> & { seats: string };
type Key = "name" | "address" | "phone" | "seats";

function validate(d: Draft): Errors<Key> {
  const seats = Number(d.seats);
  return {
    name: d.name.trim() ? undefined : "매장명을 입력해 주세요.",
    address: d.address.trim() ? undefined : "매장 주소를 입력해 주세요.",
    phone: !d.phone.trim() || isPhoneNumber(d.phone) ? undefined : "전화번호를 확인해 주세요.",
    seats: d.seats === "" || (Number.isInteger(seats) && seats >= 0 && seats <= 999) ? undefined : "0~999 사이 숫자로 입력해 주세요.",
  };
}

export function StoreForm({ seed }: { seed: AccountProfile }) {
  const { profile, update } = useAccount(seed);
  const [draft, setDraft] = useState<Draft>({ ...profile.store, seats: String(profile.store.seats) });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [saved, setSaved] = useState(false);
  const set = (k: keyof Draft) => (v: string) => {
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
        update((p) => ({ ...p, store: { ...draft, seats: draft.seats === "" ? 0 : Number(draft.seats) } }));
        setSaved(true);
      }}
    >
      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="매장명" required value={draft.name} onChange={set("name")} error={errors.name} />
          <TextField label="업종" value={draft.category} onChange={set("category")} hint="예: 한식 · 찌개/백반" />
          <TextField label="매장 주소" required value={draft.address} onChange={set("address")} error={errors.address} className="md:col-span-2" autoComplete="street-address" />
          <TextField label="매장 전화" value={draft.phone} onChange={set("phone")} error={errors.phone} inputMode="tel" autoComplete="tel" />
          <TextField label="좌석 수" value={draft.seats} onChange={set("seats")} error={errors.seats} inputMode="numeric" />
          <TextField label="영업시간" value={draft.openHours} onChange={set("openHours")} className="md:col-span-2" />
        </div>
        <p className="mt-4 text-[12px] text-muted-foreground">주소 검색은 연동 예정입니다. 지금은 직접 입력해 주세요.</p>
        <SaveButton saved={saved} />
      </Card>
    </form>
  );
}
