import Link from "next/link";

const choice = (on: boolean) =>
  `inline-flex min-h-13 items-center justify-center rounded-xl px-2 text-lg font-extrabold transition-colors sm:px-5 ${on ? "bg-ink text-white" : "bg-bg text-ink hover:bg-accent-soft"}`;

/** On a phone the bar below has no room for both, so each page leads to the other. */
export function SalesSwitch({ here }: { here: "sales" | "visitors" }) {
  return (
    <nav aria-label="Sales and visitors" className="dash-wrap grid grid-cols-2 gap-1.5 bg-bg pb-3 lg:hidden">
      {(["sales", "visitors"] as const).map((place) => (
        <Link
          key={place}
          href={`/dashboard/${place}`}
          aria-current={place === here ? "page" : undefined}
          className={`inline-flex min-h-12 items-center justify-center rounded-xl text-lg font-extrabold transition-colors ${place === here ? "bg-ink text-white" : "bg-surface text-ink hover:bg-line"}`}
        >
          {place === "sales" ? "Sales" : "Visitors"}
        </Link>
      ))}
    </nav>
  );
}

export function PeriodPicker({ path, days, ranges }: { path: string; days: number; ranges: { days: number; label: string }[] }) {
  return (
    <nav aria-label="Period" className="grid w-full grid-cols-3 gap-1.5 sm:w-auto">
      {ranges.map((range) => (
        <Link key={range.days} href={`${path}?days=${range.days}`} aria-current={range.days === days ? "page" : undefined} className={choice(range.days === days)}>
          {range.label}
        </Link>
      ))}
    </nav>
  );
}
