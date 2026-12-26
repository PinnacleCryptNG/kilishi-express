"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  defaultSelections,
  describeSelections,
  getProduct,
  lineId,
  resolvePrice,
} from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { Reveal } from "@/components/reveal";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import { OptionPills } from "@/components/option-pills";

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
        <Reveal>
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
        </Reveal>
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {spotlights.map((item, index) => (
            <Reveal key={item.productId} delay={index * 0.06}>
              <SpotlightCard {...item} />
            </Reveal>
          ))}
        </div>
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
  const reduceMotion = useReducedMotion();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-surface-card text-ink">
      <button
        type="button"
        className="relative aspect-[4/3] overflow-hidden bg-photo"
        onClick={() => openQuickView(product.id)}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          className="h-full w-full object-cover"
        />
      </button>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-muted">{copy}</p>
        <p className="tabular-nums mt-3 text-xl font-bold">{formatNaira(price)}</p>
        <div className="mt-4">
          <OptionPills
            groups={product.optionGroups}
            selections={selections}
            onChange={(groupId, choiceId) =>
              setSelections((current) => ({ ...current, [groupId]: choiceId }))
            }
          />
        </div>
        <div className="mt-auto pt-5">
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent font-semibold text-white hover:bg-accent-hover"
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
            window.setTimeout(() => setAdded(false), 1200);
          }}
        >
          {added ? "Added ✓" : "Add to Cart"}
        </motion.button>
        </div>
      </div>
    </article>
  );
}
