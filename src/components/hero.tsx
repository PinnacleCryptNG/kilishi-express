"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useStorefront } from "@/components/storefront-context";

const ease = [0.22, 1, 0.36, 1] as const;

const tiles = [
  {
    id: "spicy-regular",
    src: "/images/studio/product-spicy.jpg",
    alt: "Kilishi Express Spicy Beef Jerky pouch",
    label: "Spicy Kilishi",
    width: 1200,
    height: 1500,
  },
  {
    id: "honey-regular",
    src: "/images/studio/product-honey.jpg",
    alt: "Kilishi Express Honey Beef Jerky pouch",
    label: "Honey Kilishi",
    width: 1200,
    height: 1500,
  },
  {
    id: "tigernut-regular",
    src: "/images/studio/product-tigernut.jpg",
    alt: "Kilishi Express Tiger-nut Beef Jerky pouch",
    label: "Tiger-nut Kilishi",
    width: 1200,
    height: 1500,
  },
  {
    id: "honey-wholesale",
    src: "/images/studio/editorial-craft.jpg",
    alt: "Kilishi pile beside a 1kg Honey Beef Jerky box",
    label: "1kg Gift & Bulk",
    width: 1600,
    height: 1200,
  },
] as const;

export function Hero() {
  const { browseCollection, openQuickView } = useStorefront();
  const reduceMotion = useReducedMotion();

  const item = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.4,
      delay: reduceMotion ? 0 : delay,
      ease,
    },
  });

  return (
    <section className="bg-bg">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div>
          <motion.p
            className="text-xs font-semibold tracking-wider text-accent uppercase"
            {...item(0)}
          >
            Kilishi Express · kXPFOODS.NG®
          </motion.p>
          <motion.h1
            className="mt-4 font-display text-4xl leading-[1.06] font-bold tracking-tight text-ink lg:text-6xl"
            {...item(0.06)}
          >
            Fresh Kaduna Kilishi, Delivered Worldwide.
          </motion.h1>
          <motion.p
            className="mt-5 max-w-md text-base text-muted lg:text-lg"
            {...item(0.12)}
          >
            100% natural, Halal-certified spiced beef jerky, mutton kilishi, and
            meat floss — crafted fresh in Kaduna.
          </motion.p>
          <motion.div
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            {...item(0.18)}
          >
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() => browseCollection("regular")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 py-3.5 font-semibold text-white hover:bg-accent-hover"
            >
              Shop Kilishi
            </motion.button>
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              onClick={() => browseCollection("wholesale")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line-strong bg-bg px-6 py-3.5 font-semibold text-ink hover:border-accent"
            >
              Wholesale Packs
            </motion.button>
          </motion.div>
        </div>

        <motion.div
          className="rounded-3xl border border-line bg-surface p-4"
          {...item(0.1)}
        >
          <div className="grid grid-cols-2 gap-3">
            {tiles.map((tile, index) => (
              <motion.button
                key={tile.id}
                type="button"
                onClick={() => openQuickView(tile.id)}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface-card"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.35,
                  delay: reduceMotion ? 0 : 0.16 + index * 0.06,
                  ease,
                }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
              >
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  width={tile.width}
                  height={tile.height}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  sizes="(max-width: 1024px) 45vw, 22vw"
                />
                <span className="absolute inset-x-0 bottom-0 bg-surface-card/95 px-3 py-2 text-left text-sm font-semibold text-ink">
                  {tile.label}
                </span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
