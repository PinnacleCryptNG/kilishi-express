"use client";

import Image from "next/image";
import { collections } from "@/lib/catalog";
import { useStorefront } from "@/components/storefront-context";

export function CollectionStrip() {
  const { browseCollection, filter } = useStorefront();

  return (
    <section className="border-b border-line bg-surface" aria-label="Shop by collection">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h2 className="text-3xl text-ink">Shop by collection</h2>
        <div className="mt-6 flex gap-4 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:overflow-visible">
          {collections.map((collection) => {
            const selected = filter === collection.id;
            return (
              <button
                key={collection.id}
                type="button"
                onClick={() => browseCollection(collection.id)}
                className={`w-40 shrink-0 text-left lg:w-auto ${
                  selected ? "outline outline-2 outline-accent" : ""
                }`}
              >
                <span className="block aspect-[4/5] overflow-hidden border border-[#E2E8E4] bg-surface-alt">
                  <Image
                    src={collection.image.src}
                    alt={collection.image.alt}
                    width={collection.image.width}
                    height={collection.image.height}
                    className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.03]"
                    sizes="(max-width: 1024px) 160px, 18vw"
                  />
                </span>
                <span className="mt-3 block text-[15px] text-ink">
                  {collection.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
