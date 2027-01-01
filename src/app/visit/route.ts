import { databaseReady, localMode, shopCall } from "@/lib/server/db";

const robots = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp\//i;
const done = () => new Response(null, { status: 204 });

/** Adds to the day's totals. Nothing about the visitor is kept, not even their internet address. */
export async function POST(request: Request) {
  const { headers } = request;
  const site = headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return done();
  if (!databaseReady || robots.test(headers.get("user-agent") ?? "")) return done();
  // The shop's own people looking at the shop are not customers.
  if (!localMode && /(?:^|;\s*)sb-[^=]+-auth-token/.test(headers.get("cookie") ?? "")) return done();
  try {
    const body = await request.text();
    if (body.length > 300) return done();
    const { source, steps } = JSON.parse(body) as { source?: unknown; steps?: unknown };
    await shopCall("shop_visit", { source: String(source), steps: Array.isArray(steps) ? steps.slice(0, 4).map(String) : [] });
  } catch (error) {
    console.error("A visit was not counted", error);
  }
  return done();
}
