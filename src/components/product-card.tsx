"use client";

import Image from "next/image";
import { useState } from "react";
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

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { openQuickView } = useStorefront();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);

  const addToBag = () => {
    addItem({
      lineId: lineId(product.id, selections),
      productId: product.id,
      name: product.name,
      imageSrc: product.image?.src,
      imageAlt: product.image?.alt,
      variantLabel: describeSelections(product, selections),
      unitPrice: price,
      quantityUnit: product.category === "other" ? "kg" : "pack",
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="flex h-full flex-col border border-[#E2E8E4] bg-surface">
      <button
        type="button"
        className="relative block aspect-[4/5] overflow-hidden bg-surface-alt"
        onClick={() => openQuickView(product.id)}
        aria-label={`Quick view ${product.name}`}
      >
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            width={product.image.width}
            height={product.image.height}
            className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <span className="flex h-full items-end p-4 font-display text-2xl text-ink">
            {product.name}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap gap-2">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className="border border-line px-2 py-1 text-xs text-ink"
            >
              {tag}
            </span>
          ))}
        </div>
        <h3 className="mt-3 text-xl text-ink">{product.name}</h3>
        <p className="tabular-nums mt-2 text-lg text-ink">
          {formatNaira(price)}
          {product.category === "other" ? " / kg" : ""}
        </p>

        <div className="mt-4 space-y-3">
          {product.optionGroups.map((group) => (
            <fieldset key={group.id}>
              <legend className="mb-2 text-sm text-muted">{group.label}</legend>
              <div className="flex flex-wrap gap-2">
                {group.choices.map((choice) => {
                  const selected = selections[group.id] === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      aria-pressed={selected}
                      className={`inline-flex min-h-11 min-w-11 items-center justify-center border px-3 text-sm ${
                        selected
                          ? "border-accent bg-accent-soft text-ink"
                          : "border-line bg-surface text-ink"
                      }`}
                      onClick={() =>
                        setSelections((current) => ({
                          ...current,
                          [group.id]: choice.id,
                        }))
                      }
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={addToBag}
            className="inline-flex min-h-12 w-full items-center justify-center bg-accent px-4 text-white hover:bg-accent-hover"
          >
            {added
              ? "Added to bag"
              : `Add to Bag — ${formatNaira(price)}${
                  product.category === "other" ? " / kg" : ""
                }`}
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product.id)}
            className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-ink underline decoration-line underline-offset-4"
          >
            Quick view
          </button>
        </div>
      </div>
    </article>
  );
}
