"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveSettings } from "@/app/dashboard/actions";
import { button, card, field } from "@/components/dashboard/ui";
import type { Result, ShopSettings } from "@/lib/dashboard";

const label = "text-lg font-extrabold";
const input = `${field} mt-1.5 font-medium`;

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const [busy, start] = useTransition();
  const [bank, setBank] = useState(settings);
  const [fee, setFee] = useState(String(settings.kadunaFee));
  const [result, setResult] = useState<Result | null>(null);

  const set = (key: "bankName" | "accountName" | "accountNumber") => (event: { target: { value: string } }) => {
    setBank((now) => ({ ...now, [key]: event.target.value }));
    setResult(null);
  };
  const save = (event: FormEvent) => {
    event.preventDefault();
    const kadunaFee = fee.trim() === "" ? NaN : Number(fee.replaceAll(",", ""));
    start(async () =>
      setResult(
        await saveSettings({ ...bank, kadunaFee }).catch(() => ({ error: "That didn’t save. Check your connection and try again." })),
      ),
    );
  };

  return (
    <form onSubmit={save} className="dash-wrap grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
      <section className={`${card} grid gap-4`}>
        <div>
          <h2 className="text-3xl">Bank account</h2>
          <p className="mt-2 text-lg leading-snug">
            Customers paying by transfer see this on their invoice. Leave all three empty to send the details yourself on WhatsApp.
          </p>
        </div>
        <label className={label}>Bank<input value={bank.bankName} onChange={set("bankName")} autoComplete="off" maxLength={60} className={input} /></label>
        <label className={label}>Name on the account<input value={bank.accountName} onChange={set("accountName")} autoComplete="off" maxLength={100} className={input} /></label>
        <label className={label}>Account number<input value={bank.accountNumber} onChange={set("accountNumber")} autoComplete="off" inputMode="numeric" className={`${input} tabular-nums`} /></label>
        <p className="leading-snug">Read the number back against your bank app before you save.</p>
      </section>
      <section className={`${card} grid gap-4`}>
        <div>
          <h2 className="text-3xl">Delivery in Kaduna State</h2>
          <p className="mt-2 text-lg leading-snug">
            Added to every order going to an address in Kaduna State. For anywhere else, set the fee on the order once you’ve agreed it.
          </p>
        </div>
        <label className={label}>Fee in naira<input value={fee} onChange={(event) => { setFee(event.target.value); setResult(null); }} autoComplete="off" inputMode="numeric" className={`${input} tabular-nums`} /></label>
      </section>
      <div className="lg:col-span-2">
        {result?.error ? <p role="alert" className="mb-3 rounded-xl bg-accent p-3.5 text-lg leading-snug font-extrabold text-white">{result.error}</p> : null}
        <button type="submit" disabled={busy} className={`${button.main} w-full sm:w-auto sm:min-w-56`}>{busy ? "Saving…" : "Save"}</button>
        {result && !result.error ? <p role="status" className="mt-3 text-lg font-extrabold sm:mt-0 sm:ml-4 sm:inline">Saved. New invoices show this now.</p> : null}
      </div>
    </form>
  );
}
