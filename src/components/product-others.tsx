"use client";

import { useCatalogue } from "@/components/catalogue-context";
import { ProductCarousel } from "@/components/product-carousel";
import { Tear } from "@/components/tear";
import { productPages } from "@/lib/product-pages";

/** Everything else on the shelf, in the same moving row as the shop. */
export function ProductOthers({ productId }: { productId: string }) {
  const { getProduct } = useCatalogue();
  const others = productPages.flatMap((page) => {
    const product = page.productId === productId ? undefined : getProduct(page.productId);
    return product ? [product] : [];
  });

  return (
    <section className="roast relative text-white">
      <Tear side="top" seed={13} fibre={false} className="text-brand" />
      <div className="pt-20 pb-28 lg:pt-28 lg:pb-36">
        <h2 className="mx-auto max-w-7xl px-4 text-[2.75rem] sm:px-6 sm:text-6xl lg:text-7xl">While you’re here</h2>
        <ProductCarousel key={productId} products={others} />
      </div>
      <Tear side="bottom" seed={17} fibre={false} className="text-accent" />
    </section>
  );
}
