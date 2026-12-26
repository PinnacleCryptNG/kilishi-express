"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useStorefront } from "@/components/storefront-context";

export function Hero() {
  const { browseCollection } = useStorefront();
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-copy]",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.06,
          ease: "power3.out",
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="bg-bg">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-16">
        <div>
          <h1
            data-hero-copy
            className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-ink lg:text-5xl"
          >
            Kaduna’s finest kilishi, packed fresh to order.
          </h1>
          <p data-hero-copy className="mt-4 max-w-md text-base text-muted lg:text-lg">
            Spiced beef, honey-glazed, tigernut, and mutton kilishi — Halal-certified
            and shipped from Kaduna across Nigeria and worldwide.
          </p>
          <div data-hero-copy className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => browseCollection("regular")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 py-3.5 font-semibold text-white hover:bg-accent-hover"
            >
              Shop kilishi
            </button>
            <button
              type="button"
              onClick={() => browseCollection("wholesale")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line-strong bg-bg px-6 py-3.5 font-semibold text-ink"
            >
              Wholesale packs
            </button>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-photo">
          <Image
            src="/images/studio/hero-editorial.jpg"
            alt="Kilishi Express spicy, honey, and tigernut pouches with a pile of kilishi"
            fill
            className="object-contain"
            sizes="(max-width: 1024px) 100vw, 36rem"
            preload
          />
        </div>
      </div>
    </section>
  );
}
