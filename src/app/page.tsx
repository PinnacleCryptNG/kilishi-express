import { Hero } from "@/components/hero";
import { CollectionStrip } from "@/components/collection-strip";
import { ProductGrid } from "@/components/product-grid";
import { WholesaleBanner } from "@/components/wholesale-banner";
import { Story } from "@/components/story";
import { TrustBar } from "@/components/trust-bar";

export default function Home() {
  return (
    <>
      <Hero />
      <CollectionStrip />
      <ProductGrid />
      <WholesaleBanner />
      <Story />
      <TrustBar />
    </>
  );
}
