import { connection } from "next/server";
import { getLiveCatalogue } from "@/lib/server/catalogue";

/**
 * Whether the discount is running, by the server's clock. Pages are kept for a
 * while and a phone's clock can be wrong, so an open page asks here.
 */
export async function GET() {
  await connection();
  const { sale } = await getLiveCatalogue();
  const now = Date.now();
  const starts = sale ? Date.parse(sale.startsAt) : 0;
  const ends = sale ? Date.parse(sale.endsAt) : 0;
  const on = Boolean(sale) && now >= starts && now < ends;
  const next = !sale || now >= ends ? null : on ? ends - now : starts - now;
  return Response.json(
    { sale: on && sale ? { percent: sale.percent, endsAt: sale.endsAt } : null, next },
    { headers: { "Cache-Control": "no-store" } },
  );
}
