"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  defaultSelections,
  describeSelections,
  lineId,
  productBadge,
  resolvePrice,
  type Product,
} from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import { OptionPills } from "@/components/option-pills";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { openQuickView } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const badge = productBadge(product);

  const addToCart = () => {
    addItem({
      lineId: lineId(product.id, selections),
      productId: product.id,
      name: product.name,
      imageSrc: product.image.src,
      imageAlt: product.image.alt,
      variantLabel: describeSelections(product, selections),
      unitPrice: price,
      quantityUnit: product.category === "other" ? "kg" : "pack",
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <motion.article
      className="flex h-full flex-col rounded-2xl border border-line bg-surface-card p-4 transition-all hover:shadow-md"
      whileHover={reduceMotion ? undefined : { y: -4 }}
    >
      <button
        type="button"
        className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-photo"
        onClick={() => openQuickView(product.id)}
        aria-label={`Quick view ${product.name}`}
      >
        <Image
          src={product.image.src}
          alt={product.image.alt}
          width={product.image.width}
          height={product.image.height}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          style={
            product.image.objectPosition
              ? { objectPosition: product.image.objectPosition }
              : undefined
          }
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
        />
        <span className="absolute top-2 left-2 rounded-full bg-accent px-2 py-1 text-[11px] font-semibold text-white">
          {badge}
        </span>
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
          Kilishi Express
        </p>
        <button
          type="button"
          onClick={() => openQuickView(product.id)}
          className="mt-1 min-h-11 text-left font-display text-base font-semibold text-ink"
        >
          {product.name}
        </button>
        <p className="tabular-nums mt-1 text-lg font-bold text-ink">
          {formatNaira(price)}
          {product.category === "other" ? "/kg" : ""}
        </p>
        <p className="mt-1 text-xs text-accent">In stock · Fresh batch</p>

        <div className="mt-3">
          <OptionPills
            groups={product.optionGroups}
            selections={selections}
            onChange={(groupId, choiceId) =>
              setSelections((current) => ({ ...current, [groupId]: choiceId }))
            }
          />
        </div>

        <div className="mt-auto pt-4">
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            onClick={addToCart}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent py-3 font-semibold text-white hover:bg-accent-hover"
          >
            {added ? "Added ✓" : "Add to Cart"}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
