import { brand } from "@/lib/brand";
import { flavours } from "@/lib/flavours";
import { looks } from "@/lib/looks";
import type { Fulfillment, PickupPayment } from "@/lib/order";

export type OrderStatus = "new" | "confirmed" | "ready" | "done" | "cancelled";

export type InvoiceItem = {
  variantId: string;
  productId: string;
  name: string;
  label: string;
  unit: "pack" | "kg";
  unitPrice: number;
  quantity: number;
};

export type Invoice = {
  ref: string;
  token: string;
  name: string;
  fulfilment: Fulfillment;
  payment: PickupPayment;
  note: string;
  address: string;
  cityState: string;
  country: string;
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  status: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  items: InvoiceItem[];
};

/** Kaduna time, wherever the server is. */
export function shopDate(iso: string, withTime = false): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit", hour12: true } : {}),
  }).format(new Date(iso));
}

/** "Today, 3:35 pm" is quicker to read on a busy day than a full date. */
export function shopWhen(iso: string): string {
  const day = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(date);
  const at = new Date(iso);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "2-digit", hour12: true }).format(at);
  if (day(at) === day(new Date())) return `Today, ${time}`;
  if (day(at) === day(new Date(Date.now() - 86_400_000))) return `Yesterday, ${time}`;
  const date = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short" }).format(at);
  return `${date}, ${time}`;
}

export function quantityText(item: Pick<InvoiceItem, "unit" | "quantity">): string {
  return item.unit === "kg" ? `${item.quantity}kg` : `${item.quantity}`;
}

export function awaitingFee(invoice: Invoice): boolean {
  return invoice.fulfilment === "delivery" && invoice.deliveryFee === null;
}

export function paymentText(invoice: Invoice): { title: string; detail: string } {
  if (invoice.status === "cancelled") {
    return { title: "Cancelled", detail: "This order was cancelled. Nothing is owed." };
  }
  if (invoice.paidAt) {
    return { title: "Paid", detail: `Payment received on ${shopDate(invoice.paidAt)}.` };
  }
  if (awaitingFee(invoice)) {
    return {
      title: "Not paid yet",
      detail: "We’ll confirm the delivery fee and send the account number on WhatsApp.",
    };
  }
  if (invoice.payment === "pay-at-pickup") {
    return { title: "Pay at pickup", detail: "Pay when you collect your order in Kaduna." };
  }
  return { title: "Not paid yet", detail: "We’ll send the account number on WhatsApp." };
}

export function handoverText(invoice: Invoice): { title: string; lines: string[] } {
  return invoice.fulfilment === "pickup"
    ? { title: "Pickup", lines: [brand.shortAddress, brand.hours.pickupShort] }
    : {
        title: "Delivery",
        lines: [invoice.address, `${invoice.cityState}, ${invoice.country}`, brand.hours.deliveryShort],
      };
}

/** Cut-out picture for a line, shared by the page, the PDF and the preview. */
export function pictureFor(item: { productId: string; variantId: string }): string {
  const look = looks[item.productId];
  if (look) return look.src;
  if (item.productId === "unbranded-dozen") return "/images/cutout/plain-six.webp";
  const flavour = flavours.find((entry) => item.variantId.includes(entry.id)) ?? flavours[0];
  return flavour.pouch;
}

/** The label colour a product is printed on, so an order reads by colour. */
export function toneFor(item: { productId: string; variantId: string }): string {
  const look = looks[item.productId];
  if (look) return look.tone;
  const id = `${item.productId} ${item.variantId}`;
  if (id.includes("tigernut")) return "green";
  if (id.includes("honey")) return "yellow";
  return id.includes("unbranded") ? "orange" : "red";
}
