import Image from "next/image";
import { ChevronIcon, WhatsAppIcon } from "@/components/icons";
import { Tear } from "@/components/tear";
import { brand } from "@/lib/brand";
import type { ProductPage } from "@/lib/product-pages";

/** The ingredients list at poster size. */
export function ProductIngredients({ page }: { page: ProductPage }) {
  const { big, photo } = page;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 lg:pt-16 lg:pb-28">
      <div className={photo ? "grid items-center gap-x-14 gap-y-10 lg:grid-cols-[1.35fr_1fr]" : undefined}>
        <div>
          <h2 className="text-3xl sm:text-4xl">{big.title}</h2>
          <p className={`item-big mt-4 text-accent ${photo ? "" : "max-w-5xl"}`}>{big.text}</p>
          <p className="mt-6 max-w-lg text-xl">{big.note}</p>
        </div>
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(max-width: 1023px) 92vw, 480px"
            className={`w-full rounded-3xl object-cover ${
              photo.width > photo.height ? "aspect-[4/3]" : "aspect-[4/5] max-lg:max-h-[34rem]"
            }`}
          />
        ) : null}
      </div>
    </section>
  );
}

const shared: ProductPage["questions"] = [
  { ask: "Is it halal?", answer: "Yes. We’re halal-certified." },
  {
    ask: "How do I pay?",
    answer:
      "Put your order together here and it opens in WhatsApp with an invoice. We confirm everything with you there and tell you where to pay. You won’t be asked for card details on this site.",
  },
  {
    ask: "How much is delivery?",
    answer:
      "It depends on where it’s going. We confirm the fee on WhatsApp before you pay, and there’s no fee if you pick up.",
  },
  {
    ask: "Do you send it abroad?",
    answer: "Yes, we deliver across Nigeria and worldwide. Tell us the country when you order and we’ll confirm the fee.",
  },
  {
    ask: "Where do I pick it up?",
    answer: `${brand.shortAddress}. We’re open for pickup ${brand.hours.pickupShort}.`,
  },
];

/** Plain disclosures, so they work before any script has loaded. */
export function ProductQuestions({ page }: { page: ProductPage }) {
  return (
    <section className="relative bg-brand text-white">
      <Tear side="top" seed={31} fibre={false} className={page.bulk ? "text-field" : "text-bg"} />
      <div className="mx-auto grid max-w-7xl gap-x-14 gap-y-8 px-4 pt-20 pb-24 sm:px-6 lg:grid-cols-[1fr_1.35fr] lg:pt-28 lg:pb-32">
        <div>
          <h2 className="text-5xl text-field sm:text-6xl">Before you order</h2>
          <p className="mt-4 max-w-sm text-xl">Something else on your mind? Ask the shop directly.</p>
          <a
            href={brand.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex min-h-14 items-center gap-3 rounded-xl bg-field px-6 text-xl font-extrabold text-ink hover:bg-white"
          >
            <WhatsAppIcon className="h-6 w-6" />
            Ask on WhatsApp
          </a>
        </div>
        <div className="grid content-start gap-2">
          {[...page.questions, ...shared].map((item) => (
            <details key={item.ask} className="question">
              <summary>
                {item.ask}
                <ChevronIcon className="h-5 w-5 shrink-0" />
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
