import { SettingsForm } from "@/components/dashboard/settings-form";
import { Band } from "@/components/dashboard/ui";
import type { ShopSettings } from "@/lib/dashboard";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

export default async function PaymentPage() {
  const { data: settings } = await staffPage<ShopSettings>("staff_settings", {}, ["owner"]);
  return (
    <>
      <Band tone="roast" title="Payment" text="Where customers send their money, and what delivery costs in Kaduna State. Only owners can see or change this page." />
      <SettingsForm settings={settings} />
    </>
  );
}
