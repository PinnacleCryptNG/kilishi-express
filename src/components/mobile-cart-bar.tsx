"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Stays away until the visitor scrolls past the first screen's own order button. */
export function MobileCartBar() {
  const past = useSyncExternalStore(
    subscribe,
    () => window.scrollY > window.innerHeight * 0.8,
    () => false,
  );
  const { itemCount, subtotal, openDrawer, ready, drawerOpen } = useCart();
  const reduceMotion = useReducedMotion();

  if (!past || !ready || itemCount === 0 || drawerOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 md:hidden">
      <motion.button
        type="button"
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        onClick={openDrawer}
        className="flex min-h-14 w-full items-center justify-between rounded-xl bg-field px-5 text-lg font-extrabold text-ink ring-4 ring-ink"
      >
        <span className="tabular-nums">
          {itemCount} {itemCount === 1 ? "item" : "items"}, {formatNaira(subtotal)}
        </span>
        <span>View order</span>
      </motion.button>
    </div>
  );
}
