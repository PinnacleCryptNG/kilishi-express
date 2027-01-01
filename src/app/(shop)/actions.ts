"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import type { Invoice } from "@/lib/invoice";
import { sendOrderAlert } from "@/lib/order-alert";
import type { OrderRequest, PlacedOrder } from "@/lib/order";
import { databaseReady, shopCall } from "@/lib/server/db";
import { siteUrl } from "@/lib/site";

type Reply = { ref: string; token: string; total: number } & { error?: string; name?: string; left?: number };

const text = (value: unknown) => (typeof value === "string" ? value : "");

/** Runs once the customer has their invoice, so a slow email never holds up an order. */
async function tellTheShop(token: string) {
  const { RESEND_API_KEY: key, ORDER_ALERT_EMAIL: to, ORDER_ALERT_FROM: from } = process.env;
  if (!key || !to) return;
  try {
    const invoice = await shopCall<Invoice | null>("shop_invoice", { token });
    if (invoice) await sendOrderAlert(invoice, { key, to, from, siteUrl });
  } catch (error) {
    console.error("Order alert could not be written", error);
  }
}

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
      source: text(input.source),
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
    after(() => tellTheShop(reply.token));
    return { ok: true, ref: reply.ref, path: `/invoice/${reply.token}` };
  } catch (error) {
    console.error("Order could not be saved", error);
    return { ok: false, reason: "offline" };
  }
}
