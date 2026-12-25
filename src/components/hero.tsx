"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useStorefront } from "@/components/storefront-context";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { browseCollection } = useStorefront();
  const reduceMotion = useReducedMotion();

  const item = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.35,
      delay: reduceMotion ? 0 : delay,
      ease,
    },
  });

  return (
    <section className="bg-surface-dark text-on-dark">
      <div className="relative hidden min-h-[78vh] md:block">
        <Image
          src="/images/studio/hero-editorial.jpg"
          alt="Spiced Kilishi Express kilishi strip on charcoal slate"
          fill
          className="object-cover object-right"
          sizes="100vw"
          preload
          fetchPriority="high"
        />
        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-6xl items-center px-6">
          <div className="max-w-lg">
            <motion.h1
              className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[1.05] text-on-dark"
              {...item(0)}
            >
              Kaduna kilishi, made fresh.
            </motion.h1>
            <motion.p
              className="mt-5 text-[18px] text-on-dark-muted"
              {...item(0.08)}
            >
              100% natural, Halal-certified spiced beef jerky and meat floss.
            </motion.p>
            <motion.div className="mt-8 flex items-center gap-6" {...item(0.16)}>
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                onClick={() => browseCollection("all")}
                className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-on-dark hover:bg-accent-hover"
              >
                Shop kilishi
              </motion.button>
              <button
                type="button"
                onClick={() => browseCollection("wholesale")}
                className="inline-flex min-h-11 items-center text-on-dark underline-offset-4 hover:underline"
              >
                Wholesale packs
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="md:hidden">
        <div className="px-4 py-12">
          <motion.h1
            className="font-display text-[clamp(2.5rem,8vw,3.25rem)] leading-[1.05] text-on-dark"
            {...item(0)}
          >
            Kaduna kilishi, made fresh.
          </motion.h1>
          <motion.p className="mt-4 text-[18px] text-on-dark-muted" {...item(0.08)}>
            100% natural, Halal-certified spiced beef jerky and meat floss.
          </motion.p>
          <motion.div className="mt-8 flex flex-col items-start gap-4" {...item(0.16)}>
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() => browseCollection("all")}
              className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-on-dark hover:bg-accent-hover"
            >
              Shop kilishi
            </motion.button>
            <button
              type="button"
              onClick={() => browseCollection("wholesale")}
              className="inline-flex min-h-11 items-center text-on-dark underline-offset-4 hover:underline"
            >
              Wholesale packs
            </button>
          </motion.div>
        </div>
        <div className="relative aspect-[16/10]">
          <Image
            src="/images/studio/hero-editorial.jpg"
            alt="Spiced Kilishi Express kilishi strip on charcoal slate"
            fill
            className="object-cover object-right"
            sizes="100vw"
            preload
          />
        </div>
      </div>
    </section>
  );
}
