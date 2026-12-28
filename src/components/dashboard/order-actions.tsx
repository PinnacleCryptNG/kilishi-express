"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteOrder, updateOrder } from "@/app/dashboard/actions";
import { button, card, field } from "@/components/dashboard/ui";
import { BinIcon, CashIcon, CheckIcon, OrdersIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { whatsappNumber, type Result, type StaffOrder } from "@/lib/dashboard";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { awaitingFee, type OrderStatus } from "@/lib/invoice";

function nextStep(order: StaffOrder): { to: OrderStatus; label: string } | null {
  const pickup = order.fulfilment === "pickup";
  if (order.status === "new") return { to: "confirmed", label: "Confirm and start packing" };
  if (order.status === "confirmed") return { to: "ready", label: pickup ? "It’s ready for pickup" : "It’s out for delivery" };
  if (order.status === "ready") return { to: "done", label: pickup ? "They’ve collected it" : "It’s been delivered" };
  return null;
}

function messageFor(order: StaffOrder, link: string): string {
  const hello = `Hello ${order.name.split(" ")[0]}, this is Kilishi Express about order ${order.ref}.`;
  if (order.status === "cancelled") return `${hello} It has been cancelled.`;
  if (order.status === "ready") {
    return order.fulfilment === "pickup"
      ? `${hello} It’s ready for pickup at ${brand.shortAddress}, ${brand.hours.pickupShort}. ${link}`
      : `${hello} It’s on its way to you. ${link}`;
  }
  if (order.paidAt) return `${hello} We’ve received your payment of ${formatNaira(order.total)}. Thank you. Your paid invoice: ${link}`;
  if (awaitingFee(order)) return `${hello} We’re checking the delivery fee to ${order.cityState} and will send it shortly. ${link}`;
  const fee = order.deliveryFee ? `, including ${formatNaira(order.deliveryFee)} for delivery` : "";
  const where = order.payment === "bank-transfer" ? "The account to pay into is on your invoice" : "Your invoice";
  return `${hello} Your total is ${formatNaira(order.total)}${fee}. ${where}: ${link}`;
}

export function OrderActions({ order, canDelete }: { order: StaffOrder; canDelete: boolean }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  const [fee, setFee] = useState(order.deliveryFee?.toString() ?? "");
  const [asking, setAsking] = useState(false);
  const step = nextStep(order);
  const paid = Boolean(order.paidAt);
  const open = order.status !== "cancelled";
  const needsFee = awaitingFee(order);

  const run = (work: () => Promise<Result>) =>
    start(async () => {
      const result = await work().catch((error) => {
        unstable_rethrow(error); // moving to another page is not a failure
        return { error: "That didn’t save. Check your connection and try again." };
      });
      setError(result.error);
    });

  return (
    <section className={`${card} grid gap-3`} aria-label="What to do next">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="figure text-5xl sm:text-6xl">{formatNaira(order.total)}</p>
          <p className={`mt-1.5 text-lg leading-snug ${paid && open ? "font-extrabold text-[#24692a]" : ""}`}>
            {!open ? "Nothing more to do." : paid ? "Paid" : needsFee ? "Not paid yet, before delivery" : "Not paid yet"}
          </p>
        </div>
        <CashIcon className={`h-11 w-11 shrink-0 ${paid && open ? "text-[#2b7a30]" : "text-ink"}`} />
      </div>

      {error ? <p role="alert" className="rounded-xl bg-accent p-3.5 text-lg leading-snug font-extrabold text-white">{error}</p> : null}

      {order.fulfilment === "delivery" && open && !paid ? (
        <form
          className={`rounded-xl p-3.5 ${needsFee ? "bg-accent-soft" : "bg-surface"}`}
          onSubmit={(event) => {
            event.preventDefault();
            run(() => updateOrder(order.id, "fee", fee.trim() === "" ? null : Number(fee.replaceAll(",", ""))));
          }}
        >
          <label htmlFor="fee" className="text-lg font-extrabold">Delivery fee in naira</label>
          <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <input id="fee" inputMode="numeric" autoComplete="off" value={fee} onChange={(event) => setFee(event.target.value)} className={`${field} tabular-nums`} />
            <button type="submit" disabled={busy} className={button.dark}>Save</button>
          </div>
        </form>
      ) : null}

      {step ? (
        <button type="button" disabled={busy} onClick={() => run(() => updateOrder(order.id, "status", step.to))} className={button.main}>
          <CheckIcon className="h-6 w-6 shrink-0" />
          {step.label}
        </button>
      ) : null}
      {open ? (
        <button type="button" disabled={busy} onClick={() => run(() => updateOrder(order.id, "paid", !paid))} className={paid ? button.quiet : button.money}>
          <CashIcon className="h-6 w-6 shrink-0" />
          {paid ? "Mark as not paid" : "I’ve received the money"}
        </button>
      ) : (
        <button type="button" disabled={busy} onClick={() => run(() => updateOrder(order.id, "status", "new"))} className={button.dark}>
          Reopen this order
        </button>
      )}
      {open && !paid && order.payment === "bank-transfer" ? (
        <p className="leading-snug">Check your bank app before you mark it. A picture of a receipt isn’t proof.</p>
      ) : null}

      <div className="mt-2 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => {
            const text = messageFor(order, `${window.location.origin}/invoice/${order.token}`);
            window.open(`https://wa.me/${whatsappNumber(order.phone)}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
          }}
          className={tile}
        >
          <WhatsAppIcon className="h-7 w-7" />
          WhatsApp
        </button>
        <a href={`tel:${order.phone}`} className={tile}>
          <PhoneIcon className="h-7 w-7" />
          Call
        </a>
        <a href={`/invoice/${order.token}`} target="_blank" rel="noopener" className={tile}>
          <OrdersIcon className="h-7 w-7" />
          Invoice
        </a>
      </div>
      <p className="text-center text-lg text-muted tabular-nums">{order.phone}</p>

      {open && order.status !== "done" ? (
        asking ? (
          <div className="rounded-xl bg-surface p-3.5">
            <p className="text-lg font-extrabold">Cancel this order?</p>
            {paid ? <p>It’s marked as paid, so you may owe them a refund.</p> : null}
            <div className="mt-3 grid gap-2 min-[26rem]:grid-cols-2">
              <button type="button" disabled={busy} onClick={() => run(() => updateOrder(order.id, "status", "cancelled"))} className={button.main}>Cancel order</button>
              <button type="button" onClick={() => setAsking(false)} className={button.dark}>Keep it</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setAsking(true)} className="mx-auto min-h-11 px-3 font-extrabold text-danger underline underline-offset-4">
            Cancel this order
          </button>
        )
      ) : null}

      {!open && canDelete ? (
        paid ? (
          <p className="text-center leading-snug text-muted">This order was paid, so it stays as a record.</p>
        ) : asking ? (
          <div className="rounded-xl bg-surface p-3.5">
            <p className="text-lg font-extrabold">Delete this order for good?</p>
            <p>You can’t bring it back, and the customer’s invoice link will stop working.</p>
            <div className="mt-3 grid gap-2 min-[26rem]:grid-cols-2">
              <button type="button" disabled={busy} onClick={() => run(() => deleteOrder(order.id))} className={button.main}>
                <BinIcon className="h-6 w-6 shrink-0" />
                {busy ? "Deleting…" : "Delete order"}
              </button>
              <button type="button" disabled={busy} onClick={() => setAsking(false)} className={button.dark}>Keep it</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setAsking(true)} className="mx-auto min-h-11 px-3 font-extrabold text-danger underline underline-offset-4">
            Delete this order
          </button>
        )
      ) : null}
    </section>
  );
}

const tile =
  "flex min-h-19 min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl bg-field px-1 dash-label leading-none font-extrabold text-ink transition-colors hover:bg-ink hover:text-white";
