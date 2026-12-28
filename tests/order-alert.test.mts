import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { orderAlert, sendOrderAlert } from "../src/lib/order-alert.ts";
import type { Invoice } from "../src/lib/invoice.ts";

const real = { fetch: globalThis.fetch, error: console.error };
afterEach(() => { globalThis.fetch = real.fetch; console.error = real.error; });

const invoice: Invoice = {
  ref: "KXP-TEST01", token: "secret-token", name: "Ada <b>Test</b>", phone: "08030001111", fulfilment: "delivery", payment: "bank-transfer",
  note: "", address: "1 Hidden Street", cityState: "Kaduna State", country: "Nigeria", subtotal: 6000, deliveryFee: 2500, total: 8500,
  status: "new", paidAt: null, createdAt: "2026-12-28T18:00:00Z",
  items: [
    { variantId: "a", productId: "honey-regular", name: "Honey Kilishi", label: "Size: 250g", unit: "pack", unitPrice: 6000, quantity: 1 },
    { variantId: "b", productId: "spicy-wholesale", name: "Spicy & Hot", label: "Heat: Hot", unit: "kg", unitPrice: 1, quantity: 2 },
  ],
} as Invoice;
const settings = { key: "practice-key", to: "shop@shop.test", siteUrl: "https://shop.test" };

function replies(...statuses: (number | "drop")[]) {
  const sent: { headers: Record<string, string>; body: { to: string[]; subject: string } }[] = [];
  const logged: string[] = [];
  console.error = (line: string) => void logged.push(line);
  globalThis.fetch = async (_url, options) => {
    sent.push({ headers: options?.headers as Record<string, string>, body: JSON.parse(String(options?.body)) });
    const status = statuses[sent.length - 1] ?? 200;
    if (status === "drop") throw new TypeError("fetch failed");
    return new Response("{}", { status });
  };
  return { sent, logged };
}

test("the alert says what to pack and keeps the customer's details out", () => {
  const { subject, text, html } = orderAlert(invoice, settings.siteUrl);
  assert.equal(subject, "New order KXP-TEST01, ₦8,500");
  assert.match(text, /1 × Honey Kilishi, 250g\n2kg Spicy & Hot, Hot/);
  assert.match(html, /Spicy &amp; Hot/);
  assert.match(text, /https:\/\/shop\.test\/dashboard\?search=KXP-TEST01/);
  for (const secret of ["Ada", "08030001111", "Hidden Street", "secret-token"]) assert.ok(!(text + html + subject).includes(secret), secret);
  assert.match(orderAlert({ ...invoice, deliveryFee: null, total: 6000 }, settings.siteUrl).text, /₦6,000 before delivery\nDelivery outside Kaduna State/);
  assert.match(orderAlert({ ...invoice, fulfilment: "pickup", payment: "pay-at-pickup" }, settings.siteUrl).text, /paying at the shop/);
});

test("a retry carries the same key, so one order is one email", async () => {
  const { sent } = replies("drop", 500, 200);
  assert.equal(await sendOrderAlert(invoice, settings, 1), true);
  assert.equal(sent.length, 3);
  assert.deepEqual([...new Set(sent.map((entry) => entry.headers["Idempotency-Key"]))], ["new-order/KXP-TEST01"]);
  assert.deepEqual(sent[0].body.to, ["shop@shop.test"]);
});

test("a refused or missing setup never throws, and the key is never logged", async () => {
  const refused = replies(403);
  assert.equal(await sendOrderAlert(invoice, settings, 1), false);
  assert.equal(refused.sent.length, 1);
  assert.ok(refused.logged[0].includes("403") && !refused.logged.join().includes("practice-key"));
  const gone = replies("drop", "drop", "drop", "drop");
  assert.equal(await sendOrderAlert(invoice, settings, 1), false);
  assert.equal(gone.sent.length, 3);
  const off = replies();
  assert.equal(await sendOrderAlert(invoice, { siteUrl: settings.siteUrl }, 1), false);
  assert.equal(off.sent.length, 0);
});
