"use client";

import Image from "next/image";
import { getProduct } from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { ScrollReveal } from "@/components/scroll-reveal";
import { useStorefront } from "@/components/storefront-context";
import { cardPriceLabel } from "@/lib/catalog";

const spotlights = [
  {
    productId: "honey-wholesale",
    title: "Honey wholesale, 1kg to 5kg",
    image: {
      src: "/images/studio/product-wholesale.jpg",
      alt: "1kg Honey Beef Jerky box beside a pile of kilishi",
      width: 1024,
      height: 1024,
    },
  },
  {
    productId: "bundle-spicy-10",
    title: "10-in-1 spicy bundle",
    image: {
      src: "/images/studio/product-10in1.jpg",
      alt: "Stack of Kilishi Express spicy beef jerky pouches",
      width: 1024,
      height: 1024,
    },
  },
  {
    productId: "unbranded-dozen",
    title: "100g unbranded dozen",
    image: {
      src: "/images/studio/product-10in1.jpg",
      alt: "Stack of Kilishi Express pouches for reseller packs",
      width: 1024,
      height: 1024,
    },
  },
] as const;

export function WholesaleBanner() {
  const { openQuickView } = useStorefront();

  return (
    <section id="wholesale" className="bg-surface-dark py-16 text-on-dark">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div data-reveal>
            <h2 className="font-display text-3xl font-bold text-on-dark md:text-4xl">
              Wholesale packs
            </h2>
            <p className="mt-3 max-w-2xl text-on-dark-muted">
              1kg to 5kg boxes, 10-in-1 bundles, and unbranded dozens for events
              and resellers.
            </p>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {spotlights.map((item) => {
              const product = getProduct(item.productId)!;
              return (
                <article
                  key={item.productId}
                  data-reveal
                  className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface-card text-ink"
                >
                  <button
                    type="button"
                    className="relative aspect-square overflow-hidden bg-photo"
                    onClick={() => openQuickView(product.id)}
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      width={item.image.width}
                      height={item.image.height}
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-base font-semibold">{item.title}</h3>
                    <p className="tabular-nums mt-1 font-semibold">
                      {cardPriceLabel(product, formatNaira)}
                    </p>
                    <div className="mt-auto pt-4">
                      <button
                        type="button"
                        onClick={() => openQuickView(product.id)}
                        className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent font-semibold text-white hover:bg-accent-hover"
                      >
                        Choose Pack
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
