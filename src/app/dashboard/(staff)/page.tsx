import Form from "next/form";
import Link from "next/link";
import { LiveRefresh } from "@/components/dashboard/live-refresh";
import { Band, button, field } from "@/components/dashboard/ui";
import { PackTile } from "@/components/pack-tile";
import { BikeIcon, CancelledIcon, CashIcon, OrdersIcon, PackIcon, SealIcon, SearchIcon, ShopIcon } from "@/components/icons";
import { statusText, type OrderList, type OrderRow } from "@/lib/dashboard";
import { formatNaira } from "@/lib/format";
import { quantityText, shopWhen, type OrderStatus } from "@/lib/invoice";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

const stages = [
  { id: "new", label: "New", icon: OrdersIcon, empty: "No new orders right now. They’ll show up here by themselves." },
  { id: "confirmed", label: "Packing", icon: PackIcon, empty: "Nothing to pack. Confirm a new order and it moves here." },
  { id: "ready", label: "Ready", icon: BikeIcon, empty: "Nothing is waiting for pickup or out for delivery." },
  { id: "done", label: "Done", icon: SealIcon, empty: "No finished orders yet." },
] as const;
const cancelled = { id: "cancelled", label: "Cancelled", empty: "No cancelled orders." } as const;

function today(counts: Partial<Record<OrderStatus, number>>): string {
  const fresh = counts.new ?? 0;
  const packing = counts.confirmed ?? 0;
  const parts = [
    fresh ? `${fresh} new ${fresh === 1 ? "order" : "orders"} to confirm` : "",
    packing ? `${packing} to pack` : "",
  ].filter(Boolean);
  return parts.length ? `${parts.join(" and ")}.` : "You’re all caught up.";
}

export default async function OrdersPage({ searchParams }: PageProps<"/dashboard">) {
  const query = await searchParams;
  const search = typeof query.search === "string" ? query.search.slice(0, 80) : "";
  const stage = [...stages, cancelled].find((entry) => entry.id === query.show) ?? stages[0];
  const page = Math.max(0, Math.trunc(Number(query.page)) || 0);
  const { orders, counts } = (await staffPage<OrderList>("staff_orders", { status: stage.id, search, offset: page * 50 })).data;
  const more = (to: number) =>
    `/dashboard?${new URLSearchParams({ ...(search ? { search } : { show: stage.id }), page: String(to) })}`;

  return (
    <>
      <LiveRefresh fresh={counts.new ?? 0} />
      <Band
        tone="yellow"
        title="Orders"
        text={today(counts)}
        art={["/images/cutout/spicy.webp", "/images/cutout/honey.webp", "/images/cutout/tigernut.webp"]}
        aside={
          <Form action="/dashboard" className="relative w-full sm:w-80">
            <label htmlFor="search" className="sr-only">Find an order by name, phone or number</label>
            <input
              id="search"
              name="search"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              defaultValue={search}
              placeholder="Name, phone or number"
              className={`${field} border-transparent pr-14`}
            />
            <button type="submit" aria-label="Find" className="absolute inset-y-1 right-1 inline-flex w-12 items-center justify-center rounded-lg hover:bg-surface">
              <SearchIcon className="h-6 w-6" />
            </button>
          </Form>
        }
      >
        <nav aria-label="Order stage" className="mt-6 grid max-w-3xl grid-cols-4 gap-1.5 sm:gap-2.5">
          {stages.map(({ id, label, icon: Icon }) => {
            const current = !search && id === stage.id;
            return (
              <Link
                key={id}
                href={`/dashboard?show=${id}`}
                aria-current={current ? "page" : undefined}
                className={`flex min-w-0 flex-col items-start rounded-xl p-2 transition-colors min-[23rem]:p-2.5 sm:p-4 ${current ? "bg-ink text-white" : "bg-bg hover:bg-accent-soft"}`}
              >
                <span className="flex w-full flex-wrap items-center justify-between">
                  <span className="figure text-3xl min-[23rem]:text-4xl sm:text-5xl">{counts[id] ?? 0}</span>
                  <Icon className={`h-5 w-5 max-[22.4rem]:hidden min-[23rem]:h-6 min-[23rem]:w-6 sm:h-8 sm:w-8 ${current ? "text-field" : "text-accent"}`} />
                </span>
                <span className="mt-1.5 dash-label leading-tight font-extrabold sm:text-xl">{label}</span>
              </Link>
            );
          })}
        </nav>
      </Band>

      <div className="dash-wrap">
        {search ? (
          <div className="mb-4 flex flex-wrap items-center gap-x-4">
            <h2 className="text-2xl">{orders.length === 0 ? "Nothing" : orders.length} found for “{search}”</h2>
            <Link href="/dashboard" className="inline-flex min-h-11 items-center font-extrabold underline underline-offset-4">Show new orders</Link>
          </div>
        ) : stage.id === "cancelled" ? (
          <h2 className="mb-4 text-3xl">Cancelled orders</h2>
        ) : null}

        {orders.length === 0 ? (
          search ? null : <p className="figure max-w-xl py-6 text-3xl leading-tight! sm:text-4xl">{stage.empty}</p>
        ) : (
          <ul className="grid gap-3 sm:gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {orders.map((order) => (
              <li key={order.id} className="min-w-0"><Ticket order={order} showStage={Boolean(search)} /></li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {page > 0 ? <Link href={more(page - 1)} className={button.dark}>Newer orders</Link> : null}
          {orders.length === 50 ? <Link href={more(page + 1)} className={button.dark}>Older orders</Link> : null}
          {!search && stage.id !== "cancelled" && counts.cancelled ? (
            <Link href="/dashboard?show=cancelled" className="inline-flex min-h-12 items-center gap-2 font-extrabold underline underline-offset-4">
              <CancelledIcon className="h-5 w-5" />
              See cancelled orders ({counts.cancelled})
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}

function Ticket({ order, showStage }: { order: OrderRow; showStage: boolean }) {
  const pickup = order.fulfilment === "pickup";
  const Way = pickup ? ShopIcon : BikeIcon;
  const shown = order.items.slice(0, order.items.length > 3 ? 2 : 3);
  const rest = order.items.length - shown.length;
  const money = order.paidAt
    ? { text: "Paid", look: "text-[#24692a]" }
    : order.needsFee
      ? { text: "Set delivery fee", look: "text-accent" }
      : { text: "Not paid", look: "text-ink" };

  return (
    <Link href={`/dashboard/orders/${order.id}`} className="ticket">
      <span className="flex items-start justify-between gap-4 p-4 pb-3 sm:px-5 sm:pt-5">
        <span className="min-w-0">
          <span className="line-clamp-2 text-xl leading-tight font-extrabold break-words sm:text-2xl">{order.name}</span>
          <span className="mt-0.5 block text-base text-muted tabular-nums">
            {shopWhen(order.createdAt)}
            {showStage ? <span className="block font-extrabold text-ink">{statusText(order.status, order.fulfilment)}</span> : null}
          </span>
        </span>
        <span className="figure shrink-0 pt-0.5 text-2xl sm:text-3xl">{formatNaira(order.total)}</span>
      </span>
      <span className="grid gap-2 px-4 pb-4 sm:px-5">
        {shown.map((item) => (
          <span key={item.variantId} className="flex items-center gap-3">
            <PackTile item={item} className="h-15 w-13 p-1!" sizes="52px" />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="font-extrabold tabular-nums">{quantityText(item)}{item.unit === "kg" ? "" : " ×"}</span> {item.name}
              {item.label ? <span className="block text-base text-muted">{item.label}</span> : null}
            </span>
          </span>
        ))}
        {rest > 0 ? <span className="pl-16 text-muted">and {rest} more</span> : null}
      </span>
      <span className="ticket-stub flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 font-extrabold">
        <span className="flex min-w-0 items-center gap-2">
          <Way className="h-6 w-6 shrink-0" />
          <span className="min-w-0 break-words">{pickup ? "Pickup" : order.cityState}</span>
        </span>
        {order.status === "cancelled" ? null : (
          <span className={`flex items-center gap-2 ${money.look}`}>
            <CashIcon className="h-6 w-6 shrink-0" />
            {money.text}
          </span>
        )}
      </span>
    </Link>
  );
}
