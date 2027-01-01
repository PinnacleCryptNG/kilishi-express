import { headers } from "next/headers";
import { CopyLink } from "@/components/dashboard/copy-link";
import { PeriodPicker, SalesSwitch } from "@/components/dashboard/period";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { Band, card } from "@/components/dashboard/ui";
import type { Visits } from "@/lib/dashboard";
import { formatNaira } from "@/lib/format";
import { localMode } from "@/lib/server/db";
import { staffPage } from "@/lib/server/staff";
import { siteUrl } from "@/lib/site";
import { LINK_KEY, postLinks, sourceNames } from "@/lib/visit";

export const instant = false;

const ranges = [{ days: 1, label: "Today" }, { days: 7, label: "7 days" }, { days: 30, label: "30 days" }];
const dayText = (day: string, month: "short" | "long" = "short") =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
const number = (value: number) => value.toLocaleString("en-NG");

const steps = [
  { key: "visit", label: "Came to the shop" },
  { key: "looked", label: "Looked at a product" },
  { key: "added", label: "Added to their order" },
  { key: "opened", label: "Opened their order to check out" },
  { key: "ordered", label: "Placed the order" },
] as const;

/** Where the biggest share of people stop, in words someone can act on. */
const losses = {
  looked: "Most people leave before opening a product.",
  added: "Most people who look at a product don’t add it.",
  opened: "Most people who add something never open their order.",
  ordered: "Most people who open their order don’t place it.",
};

function biggestLoss(counts: Visits["steps"]): string | null {
  // A handful of visits says nothing yet.
  if (counts.visit < 50) return null;
  const drops = steps.slice(1).map(({ key }, index) => {
    const before = counts[steps[index].key];
    return { key, lost: before ? 1 - counts[key] / before : 0 };
  });
  const worst = drops.reduce((most, drop) => (drop.lost > most.lost ? drop : most));
  return worst.lost > 0.5 ? losses[worst.key as keyof typeof losses] : null;
}

export default async function VisitorsPage({ searchParams }: PageProps<"/dashboard/visitors">) {
  const asked = Number((await searchParams).days);
  const days = ranges.some((range) => range.days === asked) ? asked : 7;
  const { data: visits } = await staffPage<Visits>("staff_visits", { days }, ["owner", "manager"]);
  const shopUrl = localMode ? `http://${(await headers()).get("host")}` : siteUrl;
  const total = visits.steps.visit;
  const change = visits.before ? Math.round(((total - visits.before) / visits.before) * 100) : null;
  const loss = biggestLoss(visits.steps);
  const partly = visits.since && visits.since > visits.days[0].day;

  return (
    <>
      <SalesSwitch here="visitors" />
      <Band tone="green" title="Visitors" aside={<PeriodPicker path="/dashboard/visitors" days={days} ranges={ranges} />} />

      <div className="dash-wrap grid items-start gap-4 lg:gap-5 xl:grid-cols-2">
        <section className={`${card} min-w-0`}>
          <p className="figure text-[clamp(3.5rem,2.6rem+4vw,6rem)]">{number(total)}</p>
          <p className="mt-2 text-lg">
            {total === 1 ? "visit" : "visits"} {days === 1 ? "today" : `in the last ${days} days`}
            {change === null ? "." : change === 0 ? `, the same as the ${days === 1 ? "day" : `${days} days`} before.` : `, ${Math.abs(change)}% ${change > 0 ? "more" : "fewer"} than the ${days === 1 ? "day" : `${days} days`} before.`}
            {partly ? ` Counting started on ${dayText(visits.since!, "long")}.` : null}
          </p>
          {total === 0 ? (
            <p className="mt-6 max-w-md text-xl">No visits counted yet. Post one of the links on this page and they’ll show up here.</p>
          ) : days > 1 ? (
            <SalesChart key={days} of="visits" bars={visits.days.map((entry) => ({ label: dayText(entry.day), total: entry.total }))} unit="Day" />
          ) : null}
        </section>

        <section className={`${card} min-w-0`}>
          <h2 className="text-3xl">From visit to order</h2>
          {loss ? <p className="mt-2 text-lg leading-snug">{loss}</p> : null}
          <ol className="mt-5 grid gap-4">
            {steps.map(({ key, label }) => {
              const count = visits.steps[key];
              const share = total ? Math.min(100, (count / total) * 100) : 0;
              return (
                <li key={key}>
                  <p className="flex items-baseline justify-between gap-4 leading-tight">
                    <span className="text-lg font-extrabold">{label}</span>
                    <span className="shrink-0 text-right tabular-nums">
                      <span className="figure text-2xl">{number(count)}</span>
                      {key !== "visit" && total ? <span className="ml-2 inline-block min-w-11 text-base text-muted">{share > 0 && share < 1 ? "under 1" : Math.round(share)}%</span> : null}
                    </span>
                  </p>
                  <span aria-hidden="true" className="mt-1.5 block h-3.5 overflow-hidden rounded bg-surface">
                    <span className="block h-full rounded bg-brand" style={{ width: count ? `max(4px, ${share}%)` : 0 }} />
                  </span>
                </li>
              );
            })}
          </ol>
          {total ? <p className="mt-4 text-base text-muted">Percentages are out of everyone who came.</p> : null}
        </section>

        <section className={`${card} min-w-0`}>
          <h2 className="text-3xl">Where they came from</h2>
          {visits.sources.length ? (
            <table className="mt-4 w-full tabular-nums">
              <thead className="text-base text-muted max-[23rem]:text-[0.9375rem]">
                <tr>
                  <th scope="col" className="pb-2 text-left font-medium">Place</th>
                  <th scope="col" className="pb-2 pl-2 text-right sm:pl-3 font-medium">Visits</th>
                  <th scope="col" className="pb-2 pl-2 text-right sm:pl-3 font-medium">Orders</th>
                  <th scope="col" className="pb-2 pl-2 text-right sm:pl-3 font-medium">Worth</th>
                </tr>
              </thead>
              <tbody className="text-lg max-[23rem]:text-base">
                {visits.sources.map((row) => (
                  <tr key={row.source}>
                    <th scope="row" className="py-2 text-left leading-tight font-extrabold">{sourceNames[row.source]}</th>
                    <td className="py-2 pl-2 text-right sm:pl-3">{number(row.visits)}</td>
                    <td className="py-2 pl-2 text-right sm:pl-3">{number(row.orders)}</td>
                    <td className={`py-2 pl-2 text-right sm:pl-3 ${row.value ? "font-extrabold" : ""}`}>{formatNaira(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-3 text-lg">Nothing to show for this period yet.</p>
          )}
          <p className="mt-4 text-base leading-snug text-muted">
            Worth is the packs ordered, without delivery, paid or not. Cancelled orders are left out. “No source given” means they typed the address or the app didn’t say.
          </p>
        </section>

        <section className={`${card} min-w-0`}>
          <h2 className="text-3xl">Links to post</h2>
          <p className="mt-2 text-lg leading-snug">Use the matching link in each place, and its visits and orders are counted under that name.</p>
          <ul className="mt-4 grid gap-4">
            {postLinks.map((source) => {
              const url = `${shopUrl}/?${LINK_KEY}=${source}`;
              return (
                <li key={source} className="flex items-center justify-between gap-3">
                  <p className="min-w-0 leading-tight">
                    <span className="block text-lg font-extrabold">{sourceNames[source]}</span>
                    <span className="block text-base text-muted">{new URL(url).host.replace(/^www\./, "")}/<wbr /><span className="whitespace-nowrap max-[23rem]:text-[0.9375rem]">{new URL(url).search}</span></span>
                  </p>
                  <CopyLink url={url} name={sourceNames[source]} />
                </li>
              );
            })}
          </ul>
        </section>

        <p className="text-base leading-snug text-muted xl:col-span-2">
          Each phone or computer counts once a day, or again if it comes back through a different link. Only totals are kept, never names or numbers.
        </p>
      </div>
    </>
  );
}
