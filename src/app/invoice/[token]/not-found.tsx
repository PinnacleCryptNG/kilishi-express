import Link from "next/link";
import { brand } from "@/lib/brand";

export default function InvoiceNotFound() {
  return (
    <main data-tone="red" className="printed grid min-h-dvh content-center bg-sheet px-5 py-16 text-on-sheet sm:px-12">
      <h1 className="max-w-3xl text-6xl leading-[0.92]! sm:text-8xl">We can’t find that invoice</h1>
      <p className="mt-5 max-w-xl text-xl">
        Check that the whole link was copied. If it still won’t open, message the
        shop on WhatsApp at {brand.whatsappLocal}.
      </p>
      <Link href="/" className="mt-8 inline-flex justify-self-start min-h-13 items-center rounded-xl bg-field px-6 text-lg font-extrabold text-ink">
        Go to the shop
      </Link>
    </main>
  );
}
