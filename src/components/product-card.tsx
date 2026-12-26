"use client";

import Image from "next/image";
import { useState } from "react";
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
import { VariantSelector } from "@/components/variant-selector";
import { AddToCartButton } from "@/components/add-to-cart-button";

function priceUnit(product: Product, selections: Record<string, string>) {
  const sized = product.optionGroups.find(
    (group) => group.id === "size" || group.id === "weight",
  );
  if (sized) {
    const choice = sized.choices.find((item) => item.id === selections[sized.id]);
    return choice ? `· ${choice.label}` : "";
  }
  if (product.category === "other") return "/ kg";
  if (product.id === "unbranded-dozen") return "/ dozen";
  return "";
}

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { openQuickView } = useStorefront();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const badge = productBadge(product);
  const unit = priceUnit(product, selections);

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
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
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
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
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
          className="mt-1 line-clamp-2 text-left font-display text-[15px] font-semibold text-ink lg:truncate lg:text-[16px]"
        >
          {product.name}
        </button>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="min-w-0">
            <span className="tabular-nums text-lg font-bold text-ink lg:text-xl">
              {formatNaira(price)}
            </span>
            {unit ? (
              <span className="ml-1 text-sm text-muted">{unit}</span>
            ) : null}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent-soft px-2 py-1 text-[11px] font-semibold text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            In stock
          </span>
        </div>

        <div className="mt-3">
          <VariantSelector
            groups={product.optionGroups}
            selections={selections}
            onChange={(groupId, choiceId) =>
              setSelections((current) => ({ ...current, [groupId]: choiceId }))
            }
          />
        </div>

        <div className="mt-auto pt-4">
          <AddToCartButton added={added} onClick={addToCart} />
        </div>
      </div>
    </article>
  );
}
