"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon } from "@/components/BrandIcons";

export function AddToCartButton({
  added,
  onClick,
}: {
  added: boolean;
  onClick: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent py-3 font-semibold text-white hover:bg-accent-hover"
    >
      <AnimatePresence mode="wait" initial={false}>
        {added ? (
          <motion.span
            key="added"
            className="inline-flex items-center gap-2"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            <CheckIcon className="h-4 w-4" />
            Added
          </motion.span>
        ) : (
          <motion.span
            key="add"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          >
            Add to Cart
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
