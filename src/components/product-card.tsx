"use client";

import Image from "next/image";
import {
  cardPriceLabel,
  defaultSelections,
  describeSelections,
  hasPackChoices,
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
  const multi = hasPackChoices(product);

  const addSingle = () => {
    const selections = defaultSelections(product);
    addItem({
      lineId: lineId(product.id, selections),
      productId: product.id,
      name: product.name,
      imageSrc: product.image.src,
      imageAlt: product.image.alt,
      variantLabel: describeSelections(product, selections),
      unitPrice: resolvePrice(product, selections),
      quantityUnit: product.category === "other" ? "kg" : "pack",
    });
  };

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface-card p-3 sm:p-4">
      <button
        type="button"
        className="relative block aspect-square overflow-hidden rounded-xl bg-photo"
        onClick={() => openQuickView(product.id)}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={product.image.src}
          alt={product.image.alt}
          width={product.image.width}
          height={product.image.height}
          className="h-full w-full object-cover"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
        />
      </button>

      <div className="flex flex-1 flex-col pt-3">
        <button
          type="button"
          onClick={() => openQuickView(product.id)}
          className="line-clamp-2 min-h-[3rem] text-left font-display text-[15px] font-semibold text-ink sm:text-base"
        >
          {product.name}
        </button>
        <p className="tabular-nums mt-1 text-base font-semibold text-ink">
          {cardPriceLabel(product, formatNaira)}
        </p>
        <div className="mt-auto pt-3">
          <button
            type="button"
            onClick={() => (multi ? openQuickView(product.id) : addSingle())}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-3 font-semibold text-white hover:bg-accent-hover"
          >
            {multi ? "Choose Pack" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
