import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadIcon, WhatsAppIcon } from "@/components/icons";
import { Tear } from "@/components/tear";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { awaitingFee, handoverText, paymentText, pictureFor, quantityText, shopDate } from "@/lib/invoice";
import { whatsappOrderUrl } from "@/lib/order";
import { getInvoice } from "@/lib/server/invoice";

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

  return (
    <main className={`min-h-dvh px-4 py-8 sm:py-14 ${settled ? "bg-[#2b7a30]" : "bg-accent"}`}>
      <article className="relative mx-auto max-w-2xl bg-bg px-5 pt-7 pb-10 sm:px-10 sm:pt-10">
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
            <h1 className="text-3xl sm:text-4xl">Invoice</h1>
            <p className="mt-1 text-lg font-extrabold tabular-nums">{invoice.ref}</p>
            <p className="text-muted">{shopDate(invoice.createdAt)}</p>
          </div>
        </header>

        <section
          className={`mt-7 rounded-2xl px-5 py-4 ${settled ? "bg-[#2b7a30] text-white" : "bg-field text-ink"}`}
        >
          <h2 className="text-4xl sm:text-5xl">{payment.title}</h2>
          <p className="mt-1.5 text-lg">{payment.detail}</p>
        </section>

        <ul className="mt-7 grid gap-4">
          {invoice.items.map((item) => (
            <li key={item.variantId} className="flex items-center gap-4">
              <Image
                src={pictureFor(item)}
                alt=""
                width={128}
                height={160}
                sizes="64px"
                className="h-20 w-16 shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-tight font-extrabold">{item.name}</p>
                {item.label ? <p className="text-muted">{item.label}</p> : null}
                <p className="text-muted tabular-nums">
                  {quantityText(item)} × {formatNaira(item.unitPrice)}
                </p>
              </div>
              <p className="text-lg font-extrabold tabular-nums">
                {formatNaira(item.unitPrice * item.quantity)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid grid-cols-[1fr_auto] gap-y-1.5 border-t-2 border-ink pt-4 text-lg">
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
          <dt className="mt-1 font-display text-3xl">{awaitingFee(invoice) ? "Total before delivery" : "Total"}</dt>
          <dd className="mt-1 self-end text-right text-3xl font-extrabold tabular-nums">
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
            {brand.legalName}, {brand.shortAddress}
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
