"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import type { Invoice } from "@/lib/invoice";
import type { OrderRequest, PlacedOrder } from "@/lib/order";
import { databaseReady, shopCall } from "@/lib/server/db";

type Reply = { ref: string; token: string; total: number } & { error?: string; name?: string; left?: number };

const text = (value: unknown) => (typeof value === "string" ? value : "");

/** Saves an order. Anything the browser sends is checked again in the database. */
export async function placeOrder(input: OrderRequest): Promise<PlacedOrder> {
  if (!databaseReady) return { ok: false, reason: "offline" };
  try {
    const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
    const reply = await shopCall<Reply>("shop_create_order", {
      requestId: text(input.requestId),
      clientHash: visitor
        ? createHash("sha256").update(`${process.env.SUPABASE_SECRET_KEY ?? "local"}:${visitor}`).digest("hex")
        : null,
      name: text(input.name),
      phone: text(input.phone),
      fulfilment: text(input.fulfilment),
      payment: text(input.payment),
      note: text(input.note),
      address: text(input.address),
      cityState: text(input.cityState),
      country: text(input.country),
      area: text(input.area),
      expectedTotal: Number(input.expectedTotal),
      expectedFee: Math.trunc(Number(input.expectedFee)) || 0,
      items: (Array.isArray(input.items) ? input.items : []).slice(0, 60).map((item) => ({
        variantId: text(item?.variantId),
        quantity: Math.trunc(Number(item?.quantity)) || 0,
      })),
    });
    if (reply.error === "sold_out") {
      return { ok: false, reason: "sold_out", name: reply.name ?? "", left: reply.left ?? 0 };
    }
    if (reply.error === "price_changed" || reply.error === "too_many" || reply.error === "invalid") {
      return { ok: false, reason: reply.error };
    }
    // The order is safe by now, so a hiccup here only means the details wait on the invoice.
    const invoice = await shopCall<Invoice | null>("shop_invoice", { token: reply.token }).catch(() => null);
    return { ok: true, ref: reply.ref, path: `/invoice/${reply.token}`, total: invoice?.total ?? reply.total, bank: invoice?.bank ?? null };
  } catch (error) {
    console.error("Order could not be saved", error);
    return { ok: false, reason: "offline" };
  }
}
