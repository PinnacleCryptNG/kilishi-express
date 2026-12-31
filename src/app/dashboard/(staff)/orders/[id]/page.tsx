import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/dashboard/order-actions";
import { Band, card, type Tone } from "@/components/dashboard/ui";
import { PackTile } from "@/components/pack-tile";
import { BackIcon, BikeIcon, OrdersIcon, PackIcon, SealIcon, ShopIcon } from "@/components/icons";
import { statusText, type StaffOrder } from "@/lib/dashboard";
import { WasPrice } from "@/components/price";
import { formatNaira } from "@/lib/format";
import { awaitingFee, pictureFor, quantityText, savedOn, shopDate, shopWhen, type OrderStatus } from "@/lib/invoice";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

const tones: Record<OrderStatus, Tone> = { new: "yellow", confirmed: "red", ready: "orange", done: "green", cancelled: "roast" };

export default async function OrderPage({ params }: PageProps<"/dashboard/orders/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { me, data: order } = await staffPage<StaffOrder | null>("staff_order", { id });
  if (!order) notFound();
  const pickup = order.fulfilment === "pickup";

  return (
    <>
      <Band
        tone={tones[order.status]}
        title={order.name}
        art={order.items.map(pictureFor)}
        text={<p className="tabular-nums">{order.ref}, {shopDate(order.createdAt, true)}</p>}
        above={
          <Link href={`/dashboard?show=${order.status}`} className="-mt-2 mb-2 inline-flex min-h-11 items-center gap-2 text-lg font-extrabold underline-offset-4 hover:underline">
            <BackIcon className="h-5 w-5" />
            Orders
          </Link>
        }
      >
        {order.status === "cancelled" ? <p className="mt-4 text-2xl font-extrabold">Cancelled</p> : <Journey status={order.status} pickup={pickup} />}
      </Band>

      <div className="dash-wrap grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24rem)] lg:gap-5">
        <div className="min-w-0 lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1">
          <OrderActions key={`${order.status}-${order.deliveryFee}-${order.paidAt}`} order={order} canDelete={me.role === "owner"} />
        </div>

        <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1 lg:gap-5">
          <section className={card}>
            <h2 className="text-3xl">What to pack</h2>
            <ul className="mt-4 grid gap-4">
              {order.items.map((item) => (
                <li key={item.variantId} className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3.5 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:gap-x-5">
                  <PackTile item={item} className="h-22 w-18 sm:h-27 sm:w-22" sizes="88px" />
                  <p className="min-w-0 text-lg leading-tight">
                    <span className="block text-xl leading-tight font-extrabold sm:text-2xl">{quantityText(item)}{item.unit === "kg" ? "" : " ×"} {item.name}</span>
                    {item.label ? <span className="block text-muted">{item.label}</span> : null}
                  </p>
                  <p className="figure text-right text-2xl sm:text-3xl">
                    <WasPrice was={item.listPrice && item.listPrice * item.quantity} now={item.unitPrice * item.quantity} className="block" />
                    {formatNaira(item.unitPrice * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1.5 border-t-3 border-dotted border-line-strong pt-4 text-lg">
              {order.salePercent ? (
                <>
                  <dt>{order.salePercent}% website discount</dt>
                  <dd className="text-right tabular-nums">{formatNaira(savedOn(order))} off</dd>
                </>
              ) : null}
              {pickup ? null : (
                <>
                  <dt>Packs</dt>
                  <dd className="text-right tabular-nums">{formatNaira(order.subtotal)}</dd>
                  <dt>Delivery</dt>
                  <dd className="text-right tabular-nums">{order.deliveryFee === null ? "Not set" : order.deliveryFee === 0 ? "Free" : formatNaira(order.deliveryFee)}</dd>
                </>
              )}
              <dt className="font-extrabold">{awaitingFee(order) ? "Total before delivery" : "Total"}</dt>
              <dd className="figure text-right text-4xl">{formatNaira(order.total)}</dd>
            </dl>
          </section>

          <div className="grid gap-4 xl:grid-cols-2 xl:gap-5">
            <section className={card}>
              <h2 className="flex items-center gap-3 text-3xl">
                {pickup ? <ShopIcon className="h-8 w-8 shrink-0 text-accent" /> : <BikeIcon className="h-8 w-8 shrink-0 text-accent" />}
                {pickup ? "Pickup" : "Deliver to"}
              </h2>
              <p className="mt-3 text-lg break-words">
                {pickup ? (
                  <>
                    {order.payment === "pay-at-pickup" ? "Paying at pickup." : "Paying by bank transfer."}
                    {order.note ? <span className="mt-1 block">Their note: {order.note}</span> : null}
                  </>
                ) : (
                  <>{order.address}<br />{order.cityState}, {order.country}</>
                )}
              </p>
            </section>
            <section className={card}>
              <h2 className="text-3xl">History</h2>
              <ul className="mt-3 grid gap-3">
                {order.activity.map((entry, index) => (
                  <li key={index} className="leading-tight">
                    <span className="block text-lg">{entry.what}</span>
                    <span className="text-base text-muted tabular-nums">{entry.who}, {shopWhen(entry.at)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

/** Where the order is between the phone and the customer's hands. */
function Journey({ status, pickup }: { status: Exclude<OrderStatus, "cancelled">; pickup: boolean }) {
  const steps = [
    { id: "new", label: "New", icon: OrdersIcon },
    { id: "confirmed", label: "Packing", icon: PackIcon },
    { id: "ready", label: pickup ? "Ready" : "On its way", icon: pickup ? ShopIcon : BikeIcon },
    { id: "done", label: pickup ? "Collected" : "Delivered", icon: SealIcon },
  ] as const;
  const at = steps.findIndex((step) => step.id === status);
  return (
    <ol className="mt-6 grid max-w-2xl grid-cols-4" aria-label={`Stage: ${statusText(status, pickup ? "pickup" : "delivery")}`}>
      {steps.map(({ id, label, icon: Icon }, index) => (
        <li key={id} aria-current={index === at ? "step" : undefined} className="relative flex min-w-0 flex-col items-center gap-2 text-center">
          {index > 0 ? (
            <span
              aria-hidden="true"
              className={`absolute top-6 right-[calc(50%+1.85rem)] left-[calc(-50%+1.85rem)] sm:top-7 sm:right-[calc(50%+2.1rem)] sm:left-[calc(-50%+2.1rem)] ${
                index <= at ? "border-t-3 border-current" : "border-t-3 border-dotted border-current"
              }`}
            />
          ) : null}
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-full sm:h-14 sm:w-14 ${
              index === at ? "scale-115 bg-bg text-ink ring-3 ring-ink" : index < at ? "bg-ink text-white" : "border-3 border-dotted border-current"
            }`}
          >
            <Icon className="h-6.5 w-6.5 sm:h-7.5 sm:w-7.5" />
          </span>
          <span className={`dash-label px-0.5 leading-tight sm:text-lg ${index === at ? "font-extrabold" : ""}`}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
