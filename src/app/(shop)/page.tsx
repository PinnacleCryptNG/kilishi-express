import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { ProductGrid } from "@/components/product-grid";
import { WholesaleBanner } from "@/components/wholesale-banner";
import { Story } from "@/components/story";
import { brand } from "@/lib/brand";
import { jsonLd, siteUrl } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The shop itself, so Google can show its address, hours and number. */
const shop = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "GroceryStore",
      "@id": `${siteUrl}/#shop-front`,
      name: brand.name,
      legalName: "kXPFOODS.NG",
      url: `${siteUrl}/`,
      logo: `${siteUrl}/images/studio/logo-clean.png`,
      image: `${siteUrl}/images/studio/hero-editorial.jpg`,
      telephone: brand.callDisplay,
      email: brand.email,
      founder: { "@type": "Person", name: brand.ceo },
      address: {
        "@type": "PostalAddress",
        streetAddress: "No. S4 Jos Road by Ahmadu Bello Way",
        addressLocality: "Kaduna",
        addressRegion: "Kaduna State",
        addressCountry: "NG",
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "10:00",
        closes: "19:00",
      },
      currenciesAccepted: "NGN",
      sameAs: [brand.instagramUrl, brand.tiktokUrl],
    },
    { "@type": "WebSite", name: brand.name, url: `${siteUrl}/`, publisher: { "@id": `${siteUrl}/#shop-front` } },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(shop)} />
      <Hero />
      <ProductGrid />
      <WholesaleBanner />
      <Story />
    </>
  );
}
