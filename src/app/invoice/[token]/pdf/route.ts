import { getInvoice } from "@/lib/server/invoice";
import { renderInvoicePdf } from "@/lib/server/invoice-pdf";

export async function GET(_request: Request, { params }: RouteContext<"/invoice/[token]/pdf">) {
  const invoice = await getInvoice((await params).token);
  if (!invoice) return new Response("We can’t find that invoice.", { status: 404 });
  const pdf = await renderInvoicePdf(invoice);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Kilishi-Express-${invoice.ref}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
