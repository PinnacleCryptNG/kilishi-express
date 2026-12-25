import { Hero } from "@/components/hero";
import { ShopCatalog } from "@/components/shop-catalog";
import { HowOrdering } from "@/components/how-ordering";
import { Story } from "@/components/story";
import { Contact } from "@/components/contact";

export default function Home() {
  return (
    <>
      <Hero />
      <ShopCatalog />
      <HowOrdering />
      <Story />
      <Contact />
    </>
  );
}
