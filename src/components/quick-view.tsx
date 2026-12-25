"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import {
  defaultSelections,
  describeSelections,
  getProduct,
  lineId,
  resolvePrice,
} from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";

export function QuickView() {
  const { quickViewId, closeQuickView } = useStorefront();
  const product = quickViewId ? getProduct(quickViewId) : undefined;

  useEffect(() => {
    if (!quickViewId) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [quickViewId, closeQuickView]);

  if (!product) return null;

  return <QuickViewDialog key={product.id} productId={product.id} />;
}

function QuickViewDialog({ productId }: { productId: string }) {
  const product = getProduct(productId)!;
  const { addItem, openDrawer } = useCart();
  const { closeQuickView } = useStorefront();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const photo = product.image ?? product.labelImage;

  const addToBag = () => {
    addItem(
      {
        lineId: lineId(product.id, selections),
        productId: product.id,
        name: product.name,
        imageSrc: product.image?.src,
        imageAlt: product.image?.alt,
        variantLabel: describeSelections(product, selections),
        unitPrice: price,
        quantityUnit: product.category === "other" ? "kg" : "pack",
      },
      quantity,
    );
    setAdded(true);
  };

  const lineTotal = useMemo(() => price * quantity, [price, quantity]);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Close quick view"
        onClick={closeQuickView}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="absolute inset-0 flex flex-col overflow-hidden border border-line bg-surface sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90vh] sm:w-[min(100%-32px,880px)] sm:-translate-x-1/2 sm:-translate-y-1/2"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 id="quick-view-title" className="text-2xl text-ink">
            {product.name}
          </h2>
          <button
            type="button"
            onClick={closeQuickView}
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
            aria-label="Close quick view"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="grid flex-1 gap-4 overflow-y-auto p-4 md:grid-cols-2">
          <div className="bg-surface-alt">
            {photo ? (
              <Image
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                className="mx-auto max-h-40 w-full object-contain md:max-h-none md:object-cover"
              />
            ) : (
              <div className="flex aspect-[4/5] items-end p-6 font-display text-3xl">
                {product.name}
              </div>
            )}
          </div>
          <div>
            <p className="text-muted">{product.summary}</p>
            {product.ingredients ? (
              <p className="mt-3 text-sm text-ink">
                Ingredients: {product.ingredients}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-muted">
              Store in a cool dry place out of direct sunlight.
            </p>
            <p className="mt-2 text-sm text-ink">Halal certified. 100% Natural.</p>

            <div className="mt-5 space-y-4">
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
                          className={`inline-flex min-h-11 min-w-11 items-center justify-center border px-3 ${
                            selected
                              ? "border-accent bg-accent-soft"
                              : "border-line"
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

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="tabular-nums min-w-10 text-center">
                {quantity}
                {product.category === "other" ? " kg" : ""}
              </span>
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => value + 1)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

          </div>
        </div>
        <div className="border-t border-line p-4">
          <p className="tabular-nums mb-3 text-2xl text-ink">
            {formatNaira(lineTotal)}
          </p>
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
          {added ? (
            <button
              type="button"
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center border border-line"
              onClick={() => {
                closeQuickView();
                openDrawer();
              }}
            >
              View bag
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
