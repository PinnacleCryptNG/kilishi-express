import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AppChrome } from "@/components/app-chrome";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-space-grotesk",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Kilishi Express | Fresh Kaduna Kilishi, Delivered Worldwide",
  description:
    "100% natural, Halal-certified spiced beef jerky, mutton kilishi, and meat floss from Kaduna. Order online 24/7.",
  applicationName: "Kilishi Express",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Kilishi Express (kXPFOODS.NG®)",
    description:
      "Fresh Kaduna kilishi, delivered worldwide. 100% natural, Halal-certified.",
    images: [
      {
        url: "/images/studio/product-spicy.jpg",
        width: 1200,
        height: 1500,
        alt: "Kilishi Express Spicy Beef Jerky pouch",
      },
    ],
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#15803D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-ink">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
