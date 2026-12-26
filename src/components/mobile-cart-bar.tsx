"use client";

import { motion, useReducedMotion } from "motion/react";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";

export function MobileCartBar() {
  const { itemCount, subtotal, openDrawer, ready, drawerOpen } = useCart();
  const reduceMotion = useReducedMotion();

  if (!ready || itemCount === 0 || drawerOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-bg p-3 md:hidden">
      <motion.button
        type="button"
        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
        onClick={openDrawer}
        className="flex min-h-12 w-full items-center justify-between rounded-xl bg-accent px-4 font-semibold text-white"
      >
        <span className="tabular-nums">
          {itemCount} {itemCount === 1 ? "item" : "items"}, {formatNaira(subtotal)}
        </span>
        <span>View cart</span>
      </motion.button>
    </div>
  );
}
