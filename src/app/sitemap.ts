import type { MetadataRoute } from "next";
import { productPages } from "@/lib/product-pages";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, priority: 1 },
    ...productPages.map(({ slug }) => ({ url: `${siteUrl}/shop/${slug}`, priority: 0.8 })),
  ];
}
