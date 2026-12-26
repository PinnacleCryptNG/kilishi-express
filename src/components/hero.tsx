"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { motion, useReducedMotion } from "motion/react";
import { useStorefront } from "@/components/storefront-context";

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
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline();
      timeline.fromTo(
        "[data-hero-copy]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power3.out",
        },
      );
      timeline.fromTo(
        "[data-hero-tile]",
        { opacity: 0, y: 16, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: "power3.out",
        },
        "-=0.18",
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="bg-bg">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div>
          <p
            data-hero-copy
            className="text-xs font-semibold tracking-wider text-accent uppercase"
          >
            Kilishi Express · kXPFOODS.NG®
          </p>
          <h1
            data-hero-copy
            className="mt-4 font-display text-4xl leading-[1.06] font-bold tracking-tight text-ink lg:text-6xl"
          >
            Fresh Kaduna Kilishi, Delivered Worldwide.
          </h1>
          <p
            data-hero-copy
            className="mt-5 max-w-md text-base text-muted lg:text-lg"
          >
            100% natural, Halal-certified spiced beef jerky, mutton kilishi, and
            meat floss — crafted fresh in Kaduna.
          </p>
          <div data-hero-copy className="mt-8 flex flex-col gap-3 sm:flex-row">
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => browseCollection("regular")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 py-3.5 font-semibold text-white hover:bg-accent-hover"
            >
              Shop Kilishi
            </motion.button>
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => browseCollection("wholesale")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line-strong bg-bg px-6 py-3.5 font-semibold text-ink hover:border-accent"
            >
              Wholesale Packs
            </motion.button>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-surface p-4">
          <div className="grid grid-cols-2 gap-3">
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                data-hero-tile
                onClick={() => openQuickView(tile.id)}
                className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-surface-card transition-transform duration-300 hover:-translate-y-1"
              >
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  width={tile.width}
                  height={tile.height}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 1024px) 45vw, 22vw"
                />
                <span className="absolute inset-x-0 bottom-0 bg-surface-card/95 px-3 py-2 text-left text-sm font-semibold text-ink">
                  {tile.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
