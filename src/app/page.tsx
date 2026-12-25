import { Hero } from "@/components/hero";
import { ProductGrid } from "@/components/product-grid";
import { WholesaleBanner } from "@/components/wholesale-banner";
import { Story } from "@/components/story";

export default function Home() {
  return (
    <>
      <Hero />
      <ProductGrid />
      <WholesaleBanner />
      <Story />
    </>
  );
}
