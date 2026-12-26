"use client";

import Image from "next/image";
import { useState } from "react";
import {
  defaultSelections,
  describeSelections,
  getProduct,
  lineId,
  resolvePrice,
} from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { ScrollReveal } from "@/components/scroll-reveal";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import { VariantSelector } from "@/components/variant-selector";
import { AddToCartButton } from "@/components/add-to-cart-button";

const spotlights = [
  {
    productId: "spicy-wholesale",
    title: "Wholesale Kilishi (1kg–5kg)",
    copy: "Spicy from ₦21,000. Honey and Tiger-nut from ₦24,000.",
    image: {
      src: "/images/studio/editorial-craft.jpg",
      alt: "Kilishi pile beside a 1kg Honey Beef Jerky box",
      width: 1600,
      height: 1200,
    },
  },
  {
    productId: "bundle-spicy-10",
    title: "10-in-1 Wholesale Bundle",
    copy: "Spicy ₦16,000 · Other Flavours ₦18,000",
    image: {
      src: "/images/studio/product-spicy.jpg",
      alt: "Kilishi Express Spicy Beef Jerky pouch",
      width: 1200,
      height: 1500,
    },
  },
  {
    productId: "unbranded-dozen",
    title: "100g Unbranded Dozen",
    copy: "₦27,500 / dozen",
    image: {
      src: "/images/studio/product-wholesale.jpg",
      alt: "Six-pack stack of Kilishi Express wholesale pouches",
      width: 1200,
      height: 1500,
    },
  },
] as const;

export function WholesaleBanner() {
  return (
    <section id="wholesale" className="bg-surface-dark py-20 text-on-dark">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div data-reveal>
            <p className="text-xs font-semibold tracking-wider text-accent uppercase">
              Bulk & Resellers
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-on-dark md:text-4xl">
              Wholesale Packs Worth Stocking.
            </h2>
            <p className="mt-3 max-w-2xl text-on-dark-muted">
              1kg to 5kg flavour packs, 10-in-1 bundles, and unbranded dozen packs
              ready for events and resellers.
            </p>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {spotlights.map((item) => (
              <div key={item.productId} data-reveal className="h-full">
                <SpotlightCard {...item} />
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

function SpotlightCard({
  productId,
  title,
  copy,
  image,
}: (typeof spotlights)[number]) {
  const product = getProduct(productId)!;
  const { addItem } = useCart();
  const { openQuickView } = useStorefront();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const weight = product.optionGroups.find((group) => group.id === "weight");
  const weightLabel = weight
    ? weight.choices.find((choice) => choice.id === selections.weight)?.label
    : undefined;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface-card text-ink transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <button
        type="button"
        className="group relative aspect-[4/3] overflow-hidden bg-photo"
        onClick={() => openQuickView(product.id)}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </button>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="truncate font-display text-[16px] font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted">{copy}</p>
        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="tabular-nums text-xl font-bold">{formatNaira(price)}</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-1 text-[11px] font-semibold text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              In stock
            </span>
          </div>
          {weightLabel ? (
            <p className="mt-0.5 text-sm text-muted">· {weightLabel}</p>
          ) : product.id === "unbranded-dozen" ? (
            <p className="mt-0.5 text-sm text-muted">/ dozen</p>
          ) : null}
        </div>
        <div className="mt-4">
          <VariantSelector
            groups={product.optionGroups}
            selections={selections}
            onChange={(groupId, choiceId) =>
              setSelections((current) => ({ ...current, [groupId]: choiceId }))
            }
          />
        </div>
        <div className="mt-auto pt-5">
          <AddToCartButton
            added={added}
            onClick={() => {
              addItem({
                lineId: lineId(product.id, selections),
                productId: product.id,
                name: product.name,
                imageSrc: product.image.src,
                imageAlt: product.image.alt,
                variantLabel: describeSelections(product, selections),
                unitPrice: price,
                quantityUnit: "pack",
              });
              setAdded(true);
              window.setTimeout(() => setAdded(false), 1300);
            }}
          />
        </div>
      </div>
    </article>
  );
}
