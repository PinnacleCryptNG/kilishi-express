import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Sora } from "next/font/google";
import { AppChrome } from "@/components/app-chrome";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-sora",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-ibm-plex",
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
  title: "Kilishi Express | Kaduna kilishi, packed fresh to order",
  description:
    "Spiced beef, honey-glazed, tigernut, and mutton kilishi from Kaduna. Halal-certified and shipped across Nigeria and worldwide.",
  applicationName: "Kilishi Express",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Kilishi Express",
    description:
      "Kaduna’s finest kilishi, packed fresh to order.",
    images: [
      {
        url: "/images/studio/hero-editorial.jpg",
        width: 1152,
        height: 864,
        alt: "Kilishi Express spicy, honey, and tigernut pouches with kilishi",
      },
    ],
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F6D3E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${ibmPlexSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-ink">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
