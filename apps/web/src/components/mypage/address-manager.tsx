"use client";

import { useState } from "react";
import { MapPin, Plus, X } from "lucide-react";
import type { AccountProfile, DeliveryAddress } from "@/lib/api";
import { cn } from "@/lib/utils";
import { hasErrors, isPhoneNumber, type Errors } from "@/lib/validation";
import { useAccount } from "@/stores/account-store";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { TextField } from "./mypage-ui";

export const MAX_ADDRESSES = 5;

type Key = "label" | "recipient" | "phone" | "address";
const EMPTY: Omit<DeliveryAddress, "id"> = { label: "", recipient: "", phone: "", address: "", detail: "", note: "" };

function validate(a: Omit<DeliveryAddress, "id">): Errors<Key> {
  return {
    label: a.label.trim() ? undefined : "배송지 이름을 입력해 주세요.",
    recipient: a.recipient.trim() ? undefined : "받는 분을 입력해 주세요.",
    phone: isPhoneNumber(a.phone) ? undefined : "연락처를 확인해 주세요.",
    address: a.address.trim() ? undefined : "주소를 입력해 주세요.",
  };
}

export function AddressManager({ seed }: { seed: AccountProfile }) {
  const { profile, update } = useAccount(seed);
  const [editing, setEditing] = useState<DeliveryAddress | "new" | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const { addresses, defaultAddressId } = profile;
  const canAdd = addresses.length < MAX_ADDRESSES;

  const save = (input: Omit<DeliveryAddress, "id">, makeDefault: boolean) => {
    update((p) => {
      const isNew = editing === "new";
      const id = isNew ? `addr-${crypto.randomUUID().slice(0, 8)}` : (editing as DeliveryAddress).id;
      const list = isNew ? [...p.addresses, { ...input, id }] : p.addresses.map((a) => (a.id === id ? { ...input, id } : a));
      return { ...p, addresses: list, defaultAddressId: makeDefault || list.length === 1 ? id : p.defaultAddressId };
    });
    setEditing(null);
  };

  const remove = (id: string) => {
    update((p) => {
      const list = p.addresses.filter((a) => a.id !== id);
      return { ...p, addresses: list, defaultAddressId: p.defaultAddressId === id ? (list[0]?.id ?? "") : p.defaultAddressId };
    });
    setConfirmId(null);
  };

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {addresses.map((a) => {
          const isDefault = a.id === defaultAddressId;
          return (
            <li key={a.id} className={cn("rounded-2xl bg-card p-4 shadow-soft ring-1", isDefault ? "ring-forest/50" : "ring-border/60")}>
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-forest" aria-hidden />
                <h2 className="text-[15px] font-bold text-foreground">{a.label}</h2>
                {isDefault && <span className="rounded-full bg-forest-soft px-2 py-0.5 text-[11px] font-semibold text-forest">기본 배송지</span>}
              </div>
              <p className="mt-2 text-[14px] text-foreground">
                {a.recipient} · {a.phone}
              </p>
              <p className="text-[13px] text-muted-foreground">
                {a.address} {a.detail}
              </p>
              {a.note && <p className="mt-1 text-[12px] text-muted-foreground">요청사항: {a.note}</p>}

              {confirmId === a.id ? (
                <div role="alertdialog" aria-label="배송지 삭제 확인" className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-muted/80 p-3">
                  <p className="text-[13px]">‘{a.label}’ 배송지를 삭제할까요?</p>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setConfirmId(null)} className="h-9 rounded-lg px-3 text-[13px] hover:bg-card">
                      취소
                    </button>
                    <button type="button" onClick={() => remove(a.id)} className="h-9 rounded-lg bg-brown px-3 text-[13px] font-medium text-primary-foreground">
                      삭제
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => update((p) => ({ ...p, defaultAddressId: a.id }))}
                      className="h-9 rounded-full px-3.5 text-[13px] font-medium text-forest ring-1 ring-forest/40 hover:bg-forest-soft"
                    >
                      기본으로 설정
                    </button>
                  )}
                  <button type="button" onClick={() => setEditing(a)} className="h-9 rounded-full px-3.5 text-[13px] ring-1 ring-border hover:bg-muted" aria-label={`${a.label} 수정`}>
                    수정
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(a.id)}
                    disabled={addresses.length === 1}
                    title={addresses.length === 1 ? "배송지는 최소 1개 필요합니다" : undefined}
                    className="h-9 rounded-full px-3.5 text-[13px] text-muted-foreground ring-1 ring-border hover:bg-muted disabled:opacity-40"
                    aria-label={`${a.label} 삭제`}
                  >
                    삭제
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {addresses.length === 0 && <p className="rounded-2xl bg-muted/70 p-5 text-center text-[13px] text-muted-foreground">등록된 배송지가 없습니다.</p>}

      <button
        type="button"
        onClick={() => setEditing("new")}
        disabled={!canAdd}
        className="mt-4 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl text-[14px] font-medium text-forest border border-dashed border-forest/50 hover:bg-forest-soft disabled:opacity-50 md:max-w-xs"
      >
        <Plus className="size-4" aria-hidden />
        배송지 추가
      </button>
      {!canAdd && <p className="mt-2 text-[12px] text-muted-foreground">배송지는 최대 {MAX_ADDRESSES}개까지 등록할 수 있습니다.</p>}

      <Sheet open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-h-[90dvh] w-full max-w-lg gap-0 overflow-y-auto rounded-t-3xl bg-background p-0 pb-safe">
          {editing !== null && (
            <AddressForm
              key={editing === "new" ? "new" : editing.id}
              initial={editing === "new" ? EMPTY : editing}
              isNew={editing === "new"}
              isDefault={editing !== "new" && editing.id === defaultAddressId}
              onSave={save}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function AddressForm({
  initial,
  isNew,
  isDefault,
  onSave,
}: {
  initial: Omit<DeliveryAddress, "id">;
  isNew: boolean;
  isDefault: boolean;
  onSave: (a: Omit<DeliveryAddress, "id">, makeDefault: boolean) => void;
}) {
  const [draft, setDraft] = useState({ ...EMPTY, ...initial });
  const [makeDefault, setMakeDefault] = useState(isDefault);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const set = (k: keyof typeof EMPTY) => (v: string) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const next = validate(draft);
        setErrors(next);
        if (!hasErrors(next)) onSave(draft, makeDefault);
      }}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between border-b border-border/70 bg-background px-5 pb-3 pt-5">
        <div>
          <SheetTitle className="text-[18px] font-bold text-foreground">{isNew ? "배송지 추가" : "배송지 수정"}</SheetTitle>
          <SheetDescription className="mt-0.5 text-[12px] text-muted-foreground">주소 검색은 연동 예정입니다. 지금은 직접 입력해 주세요.</SheetDescription>
        </div>
        <SheetClose className="-mr-2 -mt-1 flex size-11 items-center justify-center rounded-full hover:bg-muted" aria-label="닫기">
          <X className="size-5" aria-hidden />
        </SheetClose>
      </div>
      <div className="grid gap-4 px-5 py-5">
        <TextField id="addr-label" label="배송지 이름" required value={draft.label} onChange={set("label")} error={errors.label} placeholder="예: 매장, 창고" />
        <div className="grid grid-cols-2 gap-3">
          <TextField id="addr-recipient" label="받는 분" required value={draft.recipient} onChange={set("recipient")} error={errors.recipient} />
          <TextField id="addr-phone" label="연락처" required value={draft.phone} onChange={set("phone")} error={errors.phone} inputMode="tel" />
        </div>
        <TextField id="addr-address" label="주소" required value={draft.address} onChange={set("address")} error={errors.address} />
        <TextField id="addr-detail" label="상세 주소" value={draft.detail} onChange={set("detail")} placeholder="예: 1층 주방 뒷문" />
        <TextField id="addr-note" label="배송 요청사항" value={draft.note} onChange={set("note")} placeholder="예: 오전 10시 이전 납품" />
        {!isDefault && (
          <label className="flex h-11 items-center gap-2.5 text-[14px]">
            <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="size-5 accent-[var(--color-forest)]" />
            기본 배송지로 설정
          </label>
        )}
        <button type="submit" className="h-12 rounded-xl bg-forest text-[15px] font-semibold text-primary-foreground hover:bg-forest/90">
          {isNew ? "추가" : "저장"}
        </button>
      </div>
    </form>
  );
}
