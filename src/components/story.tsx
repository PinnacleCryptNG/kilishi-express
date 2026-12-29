"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useStorefront } from "@/components/storefront-context";
import { Tear } from "@/components/tear";

/** `next` is the paper colour of the section that follows. */
export function Story({ next = "text-accent" }: { next?: "text-accent" | "text-bg" }) {
  const { browseCollection } = useStorefront();
  const sheet = useRef<HTMLButtonElement>(null);
  const [torn, setTorn] = useState(false);

  // Tears by itself the first time it is properly in view; after that it's theirs.
  useEffect(() => {
    if (!sheet.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setTorn(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(sheet.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="story" className="relative overflow-x-clip bg-brand text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-x-12 px-4 pt-28 pb-24 sm:px-6 lg:grid-cols-[1fr_1fr] lg:pt-36 lg:pb-32">
        <div className="relative">
          <h2 className="text-6xl text-field sm:text-7xl lg:text-8xl">Thin enough to see through</h2>
          <p className="mt-6 max-w-lg text-xl sm:text-2xl">
            Kilishi is beef, cut into wide thin sheets, dried, covered in spice
            and roasted. Hold one up and the light comes through the gaps.
          </p>
          <p className="mt-4 max-w-lg text-xl sm:text-2xl">
            Now tear off a corner and pass the rest round. You probably won’t get
            it back.
          </p>
          <button
            type="button"
            onClick={() => browseCollection("all")}
            className="mt-8 min-h-14 rounded-xl bg-field px-7 text-xl font-extrabold text-ink hover:bg-white"
          >
            Get a pack
          </button>
        </div>

        <button
          ref={sheet}
          type="button"
          aria-pressed={torn}
          aria-label={torn ? "Put the kilishi back together" : "Tear the kilishi"}
          onClick={() => setTorn((now) => !now)}
          className="sheet-meat"
        >
          {["top", "bottom"].map((half) => (
            <Image
              key={half}
              src="/images/cutout/sheet.webp"
              alt=""
              width={642}
              height={907}
              sizes="(max-width: 1023px) 80vw, 520px"
              className={`sheet-meat-${half}`}
            />
          ))}
        </button>
      </div>
      <Tear side="bottom" seed={17} fibre={false} className={next} />
    </section>
  );
}
