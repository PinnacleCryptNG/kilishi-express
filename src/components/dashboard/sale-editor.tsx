"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveSale } from "@/app/dashboard/actions";
import { button, card, field } from "@/components/dashboard/ui";
import type { Result, SaleSettings } from "@/lib/dashboard";

const label = "text-lg font-extrabold";
const input = `${field} mt-1.5 font-medium tabular-nums`;

/** Plain calendar days, so these never shift with the phone's time zone. */
const addDays = (day: string, count: number) => new Date(Date.parse(`${day}T00:00:00Z`) + count * 86_400_000).toISOString().slice(0, 10);
const dayText = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${day}T00:00:00Z`)).replace(",", "");

/** Sets a percentage off everything on the website, between two days. */
export function SaleEditor({ sale }: { sale: SaleSettings }) {
  const planned = sale.percent > 0;
  const [busy, start] = useTransition();
  const [percent, setPercent] = useState(String(sale.percent || 10));
  const [firstDay, setFirstDay] = useState(planned && sale.firstDay ? sale.firstDay : sale.today);
  const [lastDay, setLastDay] = useState(planned && sale.lastDay ? sale.lastDay : addDays(sale.today, 4));
  const [result, setResult] = useState<Result | null>(null);

  const send = (value: Parameters<typeof saveSale>[0]) =>
    start(async () =>
      setResult(await saveSale(value).catch(() => ({ error: "That didn’t save. Check your connection and try again." }))),
    );
  const save = (event: FormEvent) => {
    event.preventDefault();
    send({ percent: percent.trim() === "" ? NaN : Number(percent), firstDay, lastDay });
  };
  const length = firstDay && lastDay ? Math.round((Date.parse(lastDay) - Date.parse(firstDay)) / 86_400_000) + 1 : 0;

  return (
    <section className={card}>
      <h2 className="text-3xl">Website discount</h2>
      <p role="status" className="mt-2 text-lg leading-snug">
        {planned && sale.firstDay && sale.lastDay ? (
          <>
            <strong className="font-extrabold">{sale.on ? `${sale.percent}% off is on now.` : `${sale.percent}% off starts ${dayText(sale.firstDay)}.`}</strong>{" "}
            It ends by itself when {dayText(sale.lastDay)} is over.
          </>
        ) : (
          "No discount is set. When you set one, a banner shows on the website and every price drops by itself on the days you choose."
        )}
      </p>
      <form onSubmit={save} className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className={label}>Percent off<input value={percent} onChange={(event) => setPercent(event.target.value)} inputMode="numeric" autoComplete="off" className={input} /></label>
        <label className={label}>First day<input type="date" required value={firstDay} onChange={(event) => setFirstDay(event.target.value)} className={input} /></label>
        <label className={label}>Last day<input type="date" required min={firstDay} value={lastDay} onChange={(event) => setLastDay(event.target.value)} className={input} /></label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <button type="submit" disabled={busy} className={button.main}>{busy ? "Saving…" : planned ? "Save changes" : firstDay <= sale.today ? "Start the discount" : "Set the discount"}</button>
          {planned ? <button type="button" disabled={busy} onClick={() => send({ percent: 0, firstDay, lastDay })} className={button.quiet}>{sale.on ? "Stop it now" : "Cancel it"}</button> : null}
          {length > 0 ? <p className="text-lg">{length} {length === 1 ? "day" : "days"}</p> : null}
        </div>
      </form>
      {result?.error ? <p role="alert" className="mt-3 rounded-xl bg-accent p-3.5 text-lg leading-snug font-extrabold text-white">{result.error}</p> : null}
      <p className="mt-4 leading-snug">Delivery fees stay the same. Orders already placed keep their price.</p>
    </section>
  );
}
