"use client";

import { useCatalogue } from "@/components/catalogue-context";
import { ProductCard } from "@/components/product-card";
import { Tear } from "@/components/tear";
import { productPages } from "@/lib/product-pages";

/** The next three on the shelf, flavours first. */
export function ProductOthers({ productId }: { productId: string }) {
  const { getProduct } = useCatalogue();
  const others = productPages.filter((page) => page.productId !== productId).slice(0, 3);

  return (
    <section className="roast relative text-white">
      <Tear side="top" seed={13} fibre={false} className="text-brand" />
      <div className="mx-auto max-w-7xl px-4 pt-20 pb-28 sm:px-6 lg:pt-28 lg:pb-36">
        <h2 className="text-5xl sm:text-6xl">Try another one</h2>
        <div className="shop-grid shop-rail">
          {others.map((page) => (
            <ProductCard key={page.productId} product={getProduct(page.productId)!} shape="tall" />
          ))}
        </div>
      </div>
      <Tear side="bottom" seed={17} fibre={false} className="text-accent" />
    </section>
  );
}
