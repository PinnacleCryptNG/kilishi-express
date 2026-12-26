import type { NextConfig } from "next";

const supabaseHost = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).hostname
  : undefined;

const pictureFiles = [
  "./src/assets/fonts/*.ttf",
  "./public/images/cutout/*.webp",
  "./public/images/studio/logo-clean.png",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@electric-sql/pglite", "@react-pdf/renderer", "sharp"],
  // The invoice PDF and the preview pictures read these files when they are made.
  outputFileTracingIncludes: {
    "/invoice/**": pictureFiles,
    "/shop/**": pictureFiles,
    "/opengraph-image*": pictureFiles,
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/products/**" }]
      : [],
  },
  experimental: {
    // Product photos are shrunk in the browser first, so this is plenty.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async headers() {
    return [
      {
        // Private pages: never indexed, never leaked to other sites in a referrer.
        source: "/:area(invoice|dashboard)/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
