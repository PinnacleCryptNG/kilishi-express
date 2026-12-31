import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadIcon, SealIcon, WhatsAppIcon } from "@/components/icons";
import { PackRow, PackTile } from "@/components/pack-tile";
import { PayCard } from "@/components/pay-card";
import { WasPrice } from "@/components/price";
import { Tear } from "@/components/tear";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { awaitingFee, handoverText, paymentText, pictureFor, quantityText, savedOn, shopDate } from "@/lib/invoice";
import { buildOrderMessage, whatsappOrderUrl } from "@/lib/order";
import { getInvoice } from "@/lib/server/invoice";
import { siteUrl } from "@/lib/site";

// Always read fresh: the shop can mark it paid at any moment.
export const instant = false;

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const invoice = await getInvoice((await params).token);
  if (!invoice) return { title: "Invoice not found", robots: { index: false } };
  const title = `Kilishi Express invoice ${invoice.ref}`;
  const description = `${paymentText(invoice).title}. ${formatNaira(invoice.total)}${awaitingFee(invoice) ? " before delivery" : ""}.`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", siteName: brand.name },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function InvoicePage({ params }: Props) {
  const invoice = await getInvoice((await params).token);
  if (!invoice) notFound();
  const payment = paymentText(invoice);
  const handover = handoverText(invoice);
  const settled = Boolean(invoice.paidAt) && invoice.status !== "cancelled";
  const invoiceUrl = `${siteUrl}/invoice/${invoice.token}`;
  // Nothing to pay yet, so the next step is telling the shop about the order.
  const toSend = invoice.status === "new" && !invoice.paidAt && !invoice.bank;

  return (
    <main data-tone={settled ? "green" : "red"} className="printed min-h-dvh overflow-hidden bg-sheet px-4 pt-32 pb-8 sm:pt-44 sm:pb-14">
      <div className="invoice-packs relative mx-auto max-w-2xl">
        <PackRow srcs={invoice.items.map(pictureFor)} />
      </div>
      <article className="relative z-2 mx-auto max-w-2xl bg-bg px-5 pt-3 pb-10 sm:px-10 sm:pt-5">
        <div className="absolute inset-x-0 bottom-full">
          <Tear side="bottom" seed={21} fibre={false} className="text-bg" />
        </div>
        <header className="flex items-start justify-between gap-4">
          <Link href="/" aria-label="Kilishi Express home">
            <Image
              src="/images/studio/logo-clean.png"
              alt="Kilishi Express"
              width={883}
              height={456}
              sizes="170px"
              className="h-16 w-auto sm:h-20"
              preload
            />
          </Link>
          <div className="text-right">
            <h1 className="text-[2.75rem] leading-[0.9]! sm:text-6xl">Invoice</h1>
            <p className="mt-1 text-lg font-extrabold tabular-nums">{invoice.ref}</p>
            <p className="text-muted">{shopDate(invoice.createdAt)}</p>
          </div>
        </header>

        <section
          data-tone={settled ? "green" : "yellow"}
          className="printed mt-6 flex items-center justify-between gap-4 overflow-hidden rounded-2xl bg-sheet px-5 py-5 text-on-sheet"
        >
          <div className="min-w-0">
            <h2 className="text-5xl leading-[0.95]! sm:text-6xl">{payment.title}</h2>
            <p className="mt-2 text-lg leading-snug">{payment.detail}</p>
          </div>
          {settled ? <SealIcon className="h-20 w-20 shrink-0 -rotate-12 sm:h-24 sm:w-24" aria-hidden="true" /> : null}
        </section>

        {invoice.bank ? (
          <div className="mt-3">
            <PayCard bank={invoice.bank} total={invoice.total} orderRef={invoice.ref} invoiceUrl={invoiceUrl} />
          </div>
        ) : null}

        {toSend ? (
          <section aria-label="Send your order" className="mt-3 rounded-2xl bg-accent-soft p-4 text-ink sm:p-5">
            <p className="text-lg leading-snug">
              {awaitingFee(invoice)
                ? "Your order is saved. Send it to us on WhatsApp and we’ll reply with the delivery fee."
                : invoice.payment === "bank-transfer"
                  ? "Your order is saved. Send it to us on WhatsApp and we’ll reply with the account number."
                  : "Your order is saved. Send it to us on WhatsApp and we’ll confirm when to collect it."}
            </p>
            <a
              href={whatsappOrderUrl(buildOrderMessage(invoice, invoiceUrl))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-15 w-full items-center justify-center gap-2.5 rounded-xl bg-ink px-4 text-xl leading-tight font-extrabold text-white transition-colors hover:bg-roast-soft"
            >
              <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
              Send order on WhatsApp
            </a>
          </section>
        ) : null}

        <ul className="mt-7 grid gap-4">
          {invoice.items.map((item) => (
            <li key={item.variantId} className="flex items-center gap-4">
              <PackTile item={item} className="h-24 w-20 sm:h-28 sm:w-24" sizes="96px" />
              <div className="min-w-0 flex-1">
                <p className="text-xl leading-tight font-extrabold">{item.name}</p>
                {item.label ? <p className="text-muted">{item.label}</p> : null}
                <p className="text-muted tabular-nums">
                  {quantityText(item)} × {formatNaira(item.unitPrice)}
                </p>
              </div>
              <p className="figure text-right text-2xl sm:text-3xl">
                <WasPrice was={item.listPrice && item.listPrice * item.quantity} now={item.unitPrice * item.quantity} className="block" />
                {formatNaira(item.unitPrice * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid grid-cols-[1fr_auto] gap-y-1.5 border-t-3 border-dotted border-line-strong pt-5 text-lg">
          {invoice.salePercent ? (
            <>
              <dt>{invoice.salePercent}% website discount</dt>
              <dd className="text-right font-extrabold tabular-nums">You saved {formatNaira(savedOn(invoice))}</dd>
            </>
          ) : null}
          {invoice.fulfilment === "delivery" ? (
            <>
              <dt>Packs</dt>
              <dd className="text-right tabular-nums">{formatNaira(invoice.subtotal)}</dd>
              <dt>Delivery</dt>
              <dd className="text-right tabular-nums">
                {invoice.deliveryFee === null
                  ? "To be confirmed"
                  : invoice.deliveryFee === 0
                    ? "Free"
                    : formatNaira(invoice.deliveryFee)}
              </dd>
            </>
          ) : null}
          <dt className="figure mt-1 self-end text-2xl sm:text-3xl">{awaitingFee(invoice) ? "Total before delivery" : "Total"}</dt>
          <dd className="figure mt-1 self-end text-right text-5xl sm:text-6xl">
            {formatNaira(invoice.total)}
          </dd>
        </dl>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <section>
            <h2 className="text-2xl">{handover.title}</h2>
            {handover.lines.map((line) => (
              <p key={line} className="mt-1 break-words">{line}</p>
            ))}
          </section>
          <section>
            <h2 className="text-2xl">For</h2>
            <p className="mt-1 break-words">{invoice.name}</p>
            {invoice.note ? <p className="mt-1 break-words text-muted">{invoice.note}</p> : null}
          </section>
        </div>

        <div className="mt-8 grid gap-2 sm:grid-cols-2">
          <a
            href={`/invoice/${invoice.token}/pdf`}
            download={`Kilishi-Express-${invoice.ref}.pdf`}
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-lg font-extrabold text-white hover:bg-roast-soft"
          >
            <DownloadIcon className="h-5 w-5" aria-hidden="true" />
            Download PDF
          </a>
          <a
            href={whatsappOrderUrl(`Hello, this is about my order ${invoice.ref}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-field px-4 text-lg font-extrabold text-ink hover:bg-surface"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Message the shop
          </a>
        </div>

        <footer className="mt-8 text-muted">
          <p>
            {brand.legalName}, {brand.address}
          </p>
          <p>
            Call {brand.callLocal} or WhatsApp {brand.whatsappLocal}
          </p>
        </footer>
        <div className="absolute inset-x-0 top-full">
          <Tear side="top" seed={12} fibre={false} className="text-bg" />
        </div>
      </article>
      <div className="h-16" />
    </main>
  );
}
