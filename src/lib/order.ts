import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import type { CartItem } from "@/lib/cart-types";

export type Fulfillment = "pickup" | "delivery";
export type PickupPayment = "pay-at-pickup" | "bank-transfer";

export type CheckoutDetails = {
  fulfillment: Fulfillment;
  payment: PickupPayment;
  fullName: string;
  phone: string;
  pickupNote: string;
  address: string;
  cityState: string;
  country: string;
};

export type OrderRequest = {
  requestId: string;
  name: string;
  phone: string;
  fulfilment: Fulfillment;
  payment: PickupPayment;
  note: string;
  address: string;
  cityState: string;
  country: string;
  expectedTotal: number;
  items: { variantId: string; quantity: number }[];
};

export type PlacedOrder =
  | { ok: true; ref: string; path: string }
  | { ok: false; reason: "offline" | "price_changed" | "too_many" | "invalid" }
  | { ok: false; reason: "sold_out"; name: string; left: number };

/** Only for orders that could not be saved; saved ones get theirs from the database. */
export function createOrderRef(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `KXP-${n}`;
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function buildOrderSummary(
  orderRef: string,
  items: CartItem[],
  details: CheckoutDetails,
  invoiceUrl?: string,
): string {
  const lines = [
    `Kilishi Express order ${orderRef}`,
    ...(invoiceUrl ? [`Invoice: ${invoiceUrl}`] : []),
    "",
    "Items:",
    ...items.map((item) => {
      const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
      const qtyLabel =
        item.quantityUnit === "kg"
          ? `${item.quantity} kg`
          : `x${item.quantity}`;
      return `- ${item.name}${variant} ${qtyLabel}: ${formatNaira(item.unitPrice * item.quantity)}`;
    }),
    "",
    `Subtotal: ${formatNaira(cartSubtotal(items))}`,
    "",
    details.fulfillment === "pickup"
      ? "Pickup in Kaduna"
      : "Delivery",
  ];

  if (details.fulfillment === "pickup") {
    lines.push(
      `Pickup address: ${brand.shortAddress}`,
      `Pickup hours: ${brand.hours.pickupShort}`,
      details.payment === "pay-at-pickup"
        ? "Payment: Pay at pickup"
        : "Payment: Bank transfer via WhatsApp (please send account details)",
    );
    if (details.pickupNote.trim()) {
      lines.push(`Pickup note: ${details.pickupNote.trim()}`);
    }
  } else {
    lines.push(
      `Delivery hours: ${brand.hours.deliveryShort}`,
      "Please confirm the delivery fee and share bank transfer account details.",
      `Address: ${details.address.trim()}`,
      `City / State: ${details.cityState.trim()}`,
      `Country: ${details.country.trim()}`,
    );
  }

  lines.push(
    "",
    `Name: ${details.fullName.trim()}`,
    `Phone: ${details.phone.trim()}`,
  );

  return lines.join("\n");
}

export function whatsappOrderUrl(summary: string): string {
  return `${brand.whatsappUrl}?text=${encodeURIComponent(summary)}`;
}
