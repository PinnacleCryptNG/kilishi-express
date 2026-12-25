"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  defaultSelections,
  describeSelections,
  lineId,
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

  const addToBag = () => {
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
    <article className="flex h-full flex-col">
      <button
        type="button"
        className="group relative block aspect-[4/5] overflow-hidden bg-surface"
        onClick={() => openQuickView(product.id)}
        aria-label={`Quick view ${product.name}`}
      >
        <Image
          src={product.image.src}
          alt={product.image.alt}
          width={product.image.width}
          height={product.image.height}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          style={
            product.image.objectPosition
              ? { objectPosition: product.image.objectPosition }
              : undefined
          }
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
        />
      </button>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <button
            type="button"
            onClick={() => openQuickView(product.id)}
            className="min-h-11 text-left font-display text-lg leading-tight text-ink"
          >
            {product.name}
          </button>
          <p className="tabular-nums shrink-0 text-base font-semibold text-ink">
            {formatNaira(price)}
            {product.category === "other" ? "/kg" : ""}
          </p>
        </div>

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
            onClick={addToBag}
            className="inline-flex min-h-12 w-full items-center justify-center bg-accent px-4 text-on-dark hover:bg-accent-hover"
          >
            {added ? "Added" : "Add to bag"}
          </motion.button>
        </div>
      </div>
    </article>
  );
}
