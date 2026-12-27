import Link from "next/link";
import { SalesChart, type Bar } from "@/components/dashboard/sales-chart";
import { Band, card } from "@/components/dashboard/ui";
import { PackTile } from "@/components/pack-tile";
import type { Sales } from "@/lib/dashboard";
import { formatNaira } from "@/lib/format";
import { pictureFor, quantityText } from "@/lib/invoice";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

const ranges = [7, 30, 91];
const short = (day: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/** Ninety thin bars are unreadable on a phone, so three months go by week. */
function toBars(days: Sales["days"]): Bar[] {
  if (days.length <= 31) return days.map((entry) => ({ label: short(entry.day), total: entry.total }));
  const weeks: Bar[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7);
    weeks.push({
      label: `${short(week[0].day)} to ${short(week[week.length - 1].day)}`,
      total: week.reduce((sum, entry) => sum + entry.total, 0),
    });
  }
  return weeks;
}

export default async function SalesPage({ searchParams }: PageProps<"/dashboard/sales">) {
  const asked = Number((await searchParams).days);
  const days = ranges.includes(asked) ? asked : 30;
  const { data: sales } = await staffPage<Sales>("staff_sales", { days }, ["owner", "manager"]);
  const change = sales.before > 0 ? Math.round(((sales.total - sales.before) / sales.before) * 100) : null;

  const facts = [
    { label: sales.orders === 1 ? "Paid order" : "Paid orders", value: String(sales.orders) },
    { label: "Average order", value: formatNaira(sales.orders ? Math.round(sales.total / sales.orders) : 0) },
    { label: "For delivery", value: formatNaira(sales.delivery) },
    { label: "Still unpaid, all open orders", value: formatNaira(sales.unpaid) },
  ];

  return (
    <>
      <Band
        tone="red"
        title="Sales"
        art={sales.products.map(pictureFor)}
        aside={
          <nav aria-label="Period" className="grid w-full grid-cols-3 gap-1.5 sm:w-auto">
            {ranges.map((range) => (
              <Link
                key={range}
                href={`/dashboard/sales?days=${range}`}
                aria-current={range === days ? "page" : undefined}
                className={`inline-flex min-h-13 items-center justify-center rounded-xl px-2 text-lg font-extrabold transition-colors sm:px-5 ${range === days ? "bg-ink text-white" : "bg-bg text-ink hover:bg-accent-soft"}`}
              >
                {range === 91 ? "3 months" : `${range} days`}
              </Link>
            ))}
          </nav>
        }
      />

      <div className="dash-wrap grid items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className={`${card} min-w-0`}>
          <p className="figure text-[clamp(3.5rem,2.6rem+4vw,6rem)]">{formatNaira(sales.total)}</p>
          <p className="mt-2 text-lg">
            {change === null
              ? "Paid in this period."
              : change === 0
                ? "The same as the period before."
                : `${Math.abs(change)}% ${change > 0 ? "more" : "less"} than the period before.`}
          </p>
          {sales.orders ? (
            <SalesChart key={days} bars={toBars(sales.days)} unit={days > 31 ? "Week" : "Day"} />
          ) : (
            <p className="mt-6 max-w-md text-xl">No paid orders in this period. Mark an order as paid and it’s counted here.</p>
          )}
        </section>

        <div className="grid min-w-0 gap-4 lg:gap-5">
          <dl className={`${card} grid grid-cols-2 gap-x-5 gap-y-5`}>
            {facts.map((fact) => (
              <div key={fact.label} className="flex min-w-0 flex-col-reverse justify-end">
                <dt className="text-base leading-tight text-muted">{fact.label}</dt>
                <dd className="figure mb-1 text-3xl break-words sm:text-4xl">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {sales.products.length ? (
            <section className={card}>
              <h2 className="text-3xl">What sold most</h2>
              <ul className="mt-4 grid gap-4 max-[23rem]:hyphens-auto">
                {sales.products.map((item) => (
                  <li key={item.variantId} className="grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-x-3">
                    <PackTile item={item} className="h-17 w-15 p-1!" sizes="60px" />
                    <p className="min-w-0 leading-tight">
                      <span className="block text-lg leading-tight font-extrabold">{item.name}</span>
                      {item.label ? <span className="block text-base text-muted">{item.label}</span> : null}
                    </p>
                    <p className="text-right leading-tight tabular-nums">
                      <span className="figure block text-xl min-[23rem]:text-2xl">{formatNaira(item.total)}</span>
                      <span className="text-base text-muted">{quantityText(item)} sold</span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
