"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

  return (
    <AnimatePresence>
      {product ? <ProductSheet key={product.id} productId={product.id} /> : null}
    </AnimatePresence>
  );
}

function ProductSheet({ productId }: { productId: string }) {
  const product = getProduct(productId)!;
  const { addItem } = useCart();
  const { closeQuickView } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const lineTotal = useMemo(() => price * quantity, [price, quantity]);

  const addToCart = () => {
    addItem(
      {
        lineId: lineId(product.id, selections),
        productId: product.id,
        name: product.name,
        imageSrc: product.image.src,
        imageAlt: product.image.alt,
        variantLabel: describeSelections(product, selections),
        unitPrice: price,
        quantityUnit: product.category === "other" ? "kg" : "pack",
      },
      quantity,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="fixed inset-0 z-50">
      <motion.button
        type="button"
        className="absolute inset-0 bg-surface-dark/50"
        aria-label="Close product details"
        onClick={closeQuickView}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-sheet-title"
        className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl bg-bg pb-[env(safe-area-inset-bottom)] md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[90vh] md:w-[min(100%-32px,880px)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:border-line"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: reduceMotion ? 0 : 0.22 }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <h2 id="product-sheet-title" className="pr-3 font-display text-xl text-ink">
            {product.name}
          </h2>
          <button
            type="button"
            onClick={closeQuickView}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
            aria-label="Close product details"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 md:grid md:grid-cols-2 md:gap-6">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-photo">
            <Image
              src={product.image.src}
              alt={product.image.alt}
              width={product.image.width}
              height={product.image.height}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="pt-4 md:pt-0">
            <p className="text-muted">{product.summary}</p>
            {product.ingredients ? (
              <p className="mt-3 text-sm text-ink">Ingredients: {product.ingredients}</p>
            ) : null}

            <div className="mt-5 space-y-4">
              {product.optionGroups.map((group) => (
                <fieldset key={group.id}>
                  <legend className="mb-2 text-sm font-medium text-ink">{group.label}</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {group.choices.map((choice) => {
                      const selected = selections[group.id] === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          aria-pressed={selected}
                          className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
                            selected
                              ? "bg-accent text-white"
                              : "bg-surface text-ink"
                          }`}
                          onClick={() =>
                            setSelections((current) => ({
                              ...current,
                              [group.id]: choice.id,
                            }))
                          }
                        >
                          {choice.price
                            ? `${choice.label} — ${formatNaira(choice.price)}`
                            : choice.label}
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface"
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
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => value + 1)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-line p-4">
          <button
            type="button"
            onClick={addToCart}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accent-hover"
          >
            {added
              ? "Added to cart"
              : `Add to Cart — ${formatNaira(lineTotal)}`}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
