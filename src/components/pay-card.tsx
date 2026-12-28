"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, WhatsAppIcon } from "@/components/icons";
import { formatNaira } from "@/lib/format";
import { spacedNumber, type BankDetails } from "@/lib/invoice";
import { receiptUrl } from "@/lib/order";

/** The account to pay into, and the button that sends the receipt for it. */
export function PayCard({ bank, total, orderRef, path }: { bank: BankDetails; total: number; orderRef: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bank.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // The number is on screen and can be selected by hand.
    }
  };

  return (
    <section aria-label="Pay by transfer" className="rounded-2xl bg-accent-soft p-4 text-ink sm:p-5">
      <p className="text-lg leading-tight">Transfer exactly</p>
      <p className="figure mt-1 text-5xl">{formatNaira(total)}</p>
      <p className="mt-4 text-lg leading-tight">Account number</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="figure text-[clamp(1.75rem,10vw,2.5rem)] whitespace-nowrap tabular-nums select-all">{spacedNumber(bank.accountNumber)}</p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-bg px-4 text-lg font-extrabold transition-colors hover:bg-ink hover:text-white"
        >
          {copied ? <CheckIcon className="h-5 w-5" /> : <CopyIcon className="h-5 w-5" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <p className="mt-2 text-xl leading-tight font-extrabold break-words">{bank.accountName}</p>
      <p className="mt-1 text-lg leading-tight break-words">{bank.bankName}</p>
      <p className="mt-4 text-lg leading-snug">
        Put <span className="font-extrabold whitespace-nowrap">{orderRef}</span> in the transfer note, so we know it’s yours.
      </p>
      <button
        type="button"
        onClick={() => window.open(receiptUrl(orderRef, total, `${window.location.origin}${path}`), "_blank", "noopener,noreferrer")}
        className="mt-4 inline-flex min-h-15 w-full items-center justify-center gap-2.5 rounded-xl bg-ink px-4 text-xl leading-tight font-extrabold text-white transition-colors hover:bg-roast-soft"
      >
        <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
        I’ve paid, send receipt
      </button>
      <p className="mt-3 leading-snug">Attach your receipt in the chat. Once we see the money, your invoice changes to Paid.</p>
    </section>
  );
}
