"use client";

import { useState } from "react";
import { formatNaira } from "@/lib/format";

export type Bar = { label: string; total: number };

/** The next clean number up, so the scale reads easily and the bars fill it. */
function niceTop(value: number): number {
  const power = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return ([1, 2, 3, 4, 6, 8, 10].find((step) => step * power >= value) ?? 10) * power;
}

const compact = (value: number) =>
  value >= 1_000_000 ? `₦${value / 1_000_000}m` : value >= 1000 ? `₦${value / 1000}k` : `₦${value}`;

/** Bars by day or week, of money or of visits. */
export function SalesChart({ bars, unit, of = "money" }: { bars: Bar[]; unit: string; of?: "money" | "visits" }) {
  const [active, setActive] = useState<number | null>(null);
  const money = of === "money";
  const most = niceTop(Math.max(...bars.map((bar) => bar.total)));
  // Half a visit makes no sense on the scale, so its top is always an even number.
  const top = money ? most : most + (most % 2);
  const full = (value: number) => (money ? formatNaira(value) : `${value.toLocaleString("en-NG")} ${value === 1 ? "visit" : "visits"}`);
  const mark = (value: number) => (money ? compact(value) : value >= 1000 ? `${value / 1000}k` : String(value));
  const best = bars.reduce((most, bar) => (bar.total > most.total ? bar : most));
  const shown = active === null ? null : bars[active];

  return (
    <figure className="mt-6">
      <p className="min-h-7 text-lg" aria-live="polite">
        {shown ? <><span className="text-muted">{shown.label}:</span> <span className="font-extrabold tabular-nums">{full(shown.total)}</span></>
          : <><span className="text-muted">Best {unit.toLowerCase()}, {best.label}:</span> <span className="font-extrabold tabular-nums">{full(best.total)}</span></>}
      </p>
      <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-2">
        <div className="relative w-12 text-muted" aria-hidden="true">
          {[1, 0.5, 0].map((part) => (
            <span key={part} className="absolute right-0 -translate-y-1/2 text-base tabular-nums" style={{ top: `${(1 - part) * 100}%` }}>{mark(top * part)}</span>
          ))}
        </div>
        <div className="relative h-56 touch-pan-y sm:h-72" onPointerLeave={() => setActive(null)}>
          {[0, 50, 100].map((at) => (
            <span key={at} aria-hidden="true" className="absolute inset-x-0 h-px bg-line" style={{ top: `${at}%` }} />
          ))}
          <div className="absolute inset-0 flex items-stretch">
            {bars.map((bar, index) => (
              <button
                key={bar.label}
                type="button"
                aria-label={`${bar.label}, ${full(bar.total)}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
                className="flex min-w-0 flex-1 items-end justify-center px-px sm:px-0.5 focus-visible:outline-offset-0"
              >
                <span
                  className={`block w-full max-w-10 rounded-t ${active === index ? "bg-ink" : money ? "bg-accent" : "bg-brand"}`}
                  style={{ height: bar.total ? `max(3px, ${(bar.total / top) * 100}%)` : 0 }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 ml-14 flex justify-between gap-3 text-base text-muted" aria-hidden="true">
        <span>{bars[0].label}</span>
        <span className="text-right">{bars[bars.length - 1].label}</span>
      </div>
      <details className="mt-4">
        <summary className="inline-flex min-h-11 items-center font-extrabold underline underline-offset-4">See the numbers</summary>
        <table className="mt-2 w-full max-w-md">
          <thead className="text-left text-muted"><tr><th className="font-medium">{unit}</th><th className="text-right font-medium">{money ? "Paid" : "Visits"}</th></tr></thead>
          <tbody>
            {bars.map((bar) => (
              <tr key={bar.label}><td className="py-1">{bar.label}</td><td className="py-1 text-right tabular-nums">{money ? formatNaira(bar.total) : bar.total.toLocaleString("en-NG")}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
