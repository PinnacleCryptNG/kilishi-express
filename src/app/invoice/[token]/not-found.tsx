import Link from "next/link";
import { brand } from "@/lib/brand";

export default function InvoiceNotFound() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-24">
      <h1 className="text-5xl text-accent">We can’t find that invoice</h1>
      <p className="mt-4 text-xl">
        Check that the whole link was copied. If it still won’t open, message the
        shop on WhatsApp at {brand.whatsappLocal}.
      </p>
      <Link href="/" className="mt-8 inline-flex min-h-13 items-center rounded-xl bg-field px-6 text-lg font-extrabold text-ink">
        Go to the shop
      </Link>
    </main>
  );
}
