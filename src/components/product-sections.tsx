import Image from "next/image";
import { ChevronIcon, WhatsAppIcon } from "@/components/icons";
import { Tear } from "@/components/tear";
import { brand } from "@/lib/brand";
import { flavourFor } from "@/lib/flavours";
import { formatNaira } from "@/lib/format";
import type { ProductPage } from "@/lib/product-pages";

/** One sentence at poster size, its second half in the brand red. */
export function ProductIngredients({ page }: { page: ProductPage }) {
  const { big, photo } = page;
  const topping = flavourFor(page.productId)?.topping;
  return (
    <section className="graph-paper overflow-x-clip">
      <div
        className={`mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 lg:pt-16 lg:pb-28 ${
          photo ? "grid items-center gap-x-14 gap-y-12 lg:grid-cols-[1.25fr_1fr]" : ""
        }`}
      >
        <div>
          <h2 className="item-big">{big.title}</h2>
          <p className={`item-big text-accent ${photo ? "" : "max-w-5xl"}`}>{big.text}</p>
          <p className="mt-6 max-w-lg text-xl">{big.note}</p>
        </div>
        {photo ? (
          <div className="relative mx-auto w-full max-w-xl rotate-2">
            <div className="torn-photo relative" style={{ aspectRatio: photo.width > photo.height ? "5 / 4" : "4 / 5" }}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 1023px) 92vw, 560px"
                className="object-cover"
              />
            </div>
            {topping ? (
              <Image
                src={topping.src}
                alt=""
                width={topping.width}
                height={topping.height}
                sizes="240px"
                className="photo-topping"
              />
            ) : null}
          </div>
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
      "Put your order together here and it opens in WhatsApp with an invoice. If you’re paying by transfer, the account number is on the invoice. Send us your receipt once you’ve paid. You won’t be asked for card details on this site.",
  },
  {
    ask: "How much is delivery?",
    answer:
      "It’s {fee} anywhere in Kaduna State. For other places we agree the fee with you on WhatsApp before you pay, and there’s no fee if you pick up.",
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
export function ProductQuestions({ page, kadunaFee }: { page: ProductPage; kadunaFee: number }) {
  return (
    <section className="relative bg-brand text-white">
      {page.bulk ? null : <Tear side="top" seed={31} fibre={false} className="text-bg" />}
      <div className="mx-auto grid max-w-7xl gap-x-14 gap-y-8 px-4 pt-20 pb-24 sm:px-6 lg:grid-cols-[1fr_1.35fr] lg:pt-28 lg:pb-32">
        <div>
          <h2 className="text-5xl text-field sm:text-6xl">Good to know</h2>
          <p className="mt-4 max-w-sm text-xl">Can’t find your question? Message the shop and ask.</p>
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
              <p>{item.answer.replace("{fee}", formatNaira(kadunaFee))}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
