import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Invoices and the dashboard are kept out of Google by a noindex header (see
 * next.config.ts). Blocking them here would stop Google from reading it.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}
