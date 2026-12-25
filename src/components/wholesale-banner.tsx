"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/reveal";
import { useStorefront } from "@/components/storefront-context";

export function WholesaleBanner() {
  const { browseCollection } = useStorefront();
  const reduceMotion = useReducedMotion();

  return (
    <section id="wholesale" className="scroll-mt-24 bg-surface py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="relative aspect-[4/3] overflow-hidden bg-surface">
            <Image
              src="/images/studio/editorial-craft.jpg"
              alt="Kilishi pile beside a 1kg Honey Beef Jerky box"
              width={1600}
              height={1200}
              className="h-full w-full object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="text-4xl text-ink md:text-5xl">Built for bulk orders.</h2>
          <p className="mt-5 max-w-md text-[17px] text-muted">
            1kg–5kg packs, 10-in-1 bundles, and unbranded dozen packs for
            resellers and events. Shipped worldwide from Kaduna.
          </p>
          <motion.button
            type="button"
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            onClick={() => browseCollection("wholesale")}
            className="mt-8 inline-flex min-h-12 items-center justify-center bg-accent px-6 text-on-dark hover:bg-accent-hover"
          >
            Shop wholesale
          </motion.button>
        </Reveal>
      </div>
    </section>
  );
}
