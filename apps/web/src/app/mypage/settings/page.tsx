import { accountApi } from "@/lib/api";
import { Hydrated } from "@/components/mypage/hydrated";
import { SubPageHeader } from "@/components/mypage/mypage-ui";
import { SettingsPanel } from "@/components/mypage/settings-panel";

export const metadata = { title: "알림 · 데이터" };

export default async function SettingsPage() {
  const { data } = await accountApi.getAccount();
  return (
    <main className="mx-auto max-w-3xl px-5 pb-12 pt-4 md:px-8 md:pt-8">
      <SubPageHeader title="알림 · 데이터" />
      <Hydrated>
        <SettingsPanel seed={data} />
      </Hydrated>
    </main>
  );
}
