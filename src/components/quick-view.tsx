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
import { OptionPills } from "@/components/option-pills";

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
      {product ? <QuickViewDialog key={product.id} productId={product.id} /> : null}
    </AnimatePresence>
  );
}

function QuickViewDialog({ productId }: { productId: string }) {
  const product = getProduct(productId)!;
  const { addItem, openDrawer } = useCart();
  const { closeQuickView } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const price = resolvePrice(product, selections);
  const lineTotal = useMemo(() => price * quantity, [price, quantity]);

  const addToBag = () => {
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
  };

  return (
    <div className="fixed inset-0 z-50">
      <motion.button
        type="button"
        className="absolute inset-0 bg-surface-dark/50"
        aria-label="Close quick view"
        onClick={closeQuickView}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="absolute inset-0 flex flex-col overflow-hidden bg-bg sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90vh] sm:w-[min(100%-32px,880px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:border sm:border-line"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        transition={{ duration: reduceMotion ? 0 : 0.22 }}
      >
        <div className="flex items-center justify-between px-4 py-3">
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
        <div className="flex flex-1 flex-col overflow-y-auto md:grid md:grid-cols-2 md:gap-4 md:p-4">
          <div className="relative h-52 shrink-0 overflow-hidden rounded-none bg-photo md:aspect-[4/5] md:h-auto md:rounded-2xl">
            <Image
              src={product.image.src}
              alt={product.image.alt}
              width={product.image.width}
              height={product.image.height}
              className="h-full w-full object-contain md:object-cover"
              style={
                product.image.objectPosition
                  ? { objectPosition: product.image.objectPosition }
                  : undefined
              }
            />
          </div>
          <div className="bg-bg p-4 md:p-0">
            <p className="text-muted">{product.summary}</p>
            {product.ingredients ? (
              <p className="mt-3 text-sm text-ink">Ingredients: {product.ingredients}</p>
            ) : null}
            <p className="mt-3 text-sm text-muted">
              Store in a cool dry place out of direct sunlight.
            </p>
            <p className="mt-2 text-sm text-ink">Halal certified. 100% natural.</p>

            <div className="mt-5">
              <OptionPills
                groups={product.optionGroups}
                selections={selections}
                onChange={(groupId, choiceId) =>
                  setSelections((current) => ({ ...current, [groupId]: choiceId }))
                }
              />
            </div>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface"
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
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => value + 1)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div className="border-t border-line p-4">
          <p className="tabular-nums mb-3 text-2xl text-ink">{formatNaira(lineTotal)}</p>
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            onClick={addToBag}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accent-hover"
          >
            {added ? "Added ✓" : "Add to Cart"}
          </motion.button>
          {added ? (
            <button
              type="button"
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-ink"
              onClick={() => {
                closeQuickView();
                openDrawer();
              }}
            >
              View cart
            </button>
          ) : null}
        </div>
      </motion.div>
    </div>
  );
}
