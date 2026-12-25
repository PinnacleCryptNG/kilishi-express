"use client";

import { useStorefront } from "@/components/storefront-context";

export function HeroActions() {
  const { browseCollection } = useStorefront();

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => browseCollection("regular")}
        className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-white hover:bg-accent-hover"
      >
        Shop Best Sellers
      </button>
      <button
        type="button"
        onClick={() => browseCollection("wholesale")}
        className="inline-flex min-h-12 items-center justify-center border border-white bg-transparent px-6 text-white"
      >
        Wholesale & Bulk
      </button>
    </div>
  );
}
