import { formatNaira } from "./format.ts";
import type { Invoice } from "./invoice.ts";

type Settings = { key?: string; to?: string; from?: string; siteUrl: string };

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * What the shop reads when an order comes in. The customer's name, phone and
 * address stay in the dashboard, so they never pass through the email service.
 */
export function orderAlert(invoice: Invoice, siteUrl: string) {
  const waiting = invoice.fulfilment === "delivery" && invoice.deliveryFee === null;
  const total = `${formatNaira(invoice.total)}${waiting ? " before delivery" : ""}`;
  const items = invoice.items.map((item) => {
    const choices = item.label.replace(/(^|, )[^,:]+: /g, "$1");
    return `${item.unit === "kg" ? `${item.quantity}kg` : `${item.quantity} ×`} ${item.name}${choices ? `, ${choices}` : ""}`;
  });
  const next = waiting
    ? "Delivery outside Kaduna State. Set the delivery fee, then message the customer."
    : invoice.payment === "pay-at-pickup"
      ? "Pickup, paying at the shop. Confirm it when you’re ready to pack."
      : `${invoice.fulfilment === "pickup" ? "Pickup" : "Delivery in Kaduna State"}, paying by transfer. Check the money is in the bank before you pack.`;
  const link = `${siteUrl}/dashboard?search=${encodeURIComponent(invoice.ref)}`;

  return {
    subject: `New order ${invoice.ref}, ${total}`,
    text: [`New order ${invoice.ref}`, "", ...items, "", `Total: ${total}`, next, "", `Open the order: ${link}`].join("\n"),
    html: `<!doctype html><html lang="en"><body style="margin:0;padding:24px 16px;background:#f1f1ed;color:#2a0f0a;font-family:Arial,sans-serif;font-size:17px;line-height:1.45">
<div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
<div style="background:#ffc20e;padding:22px 24px"><h1 style="margin:0;font-size:28px;line-height:1.1">New order</h1><p style="margin:6px 0 0;font-weight:bold">${escape(invoice.ref)}</p></div>
<div style="padding:22px 24px 26px">
${items.map((item) => `<p style="margin:0 0 8px">${escape(item)}</p>`).join("\n")}
<p style="margin:18px 0 0;font-size:28px;line-height:1.15;font-weight:bold">${escape(total)}</p>
<p style="margin:10px 0 22px">${escape(next)}</p>
<a href="${escape(link)}" style="display:block;padding:16px;border-radius:12px;background:#c4121a;color:#ffffff;font-weight:bold;text-align:center;text-decoration:none">Open the order</a>
</div></div></body></html>`,
  };
}

/** Emails the shop about an order. Says whether it went; it never throws, as the order is already safe. */
export async function sendOrderAlert(invoice: Invoice, { key, to, from, siteUrl }: Settings, pause = 1500): Promise<boolean> {
  if (!key || !to) return false;
  const body = JSON.stringify({ from: from || "Kilishi Express <onboarding@resend.dev>", to: [to], ...orderAlert(invoice, siteUrl) });
  for (let attempt = 1; ; attempt++) {
    let problem: string;
    try {
      const reply = await fetch("https://api.resend.com/emails", {
        method: "POST",
        // The same order always has the same key, so a retry or a double tap sends one email.
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `new-order/${invoice.ref}` },
        body,
        signal: AbortSignal.timeout(8000),
      });
      if (reply.ok) return true;
      problem = `status ${reply.status}`;
      if (reply.status < 500 && reply.status !== 429) attempt = 3; // asking again won't change the answer
    } catch (error) {
      problem = error instanceof Error ? error.name : "no reply";
    }
    if (attempt >= 3) {
      console.error(`Order alert for ${invoice.ref} was not sent: ${problem}`);
      return false;
    }
    await new Promise((done) => setTimeout(done, pause * attempt));
  }
}
