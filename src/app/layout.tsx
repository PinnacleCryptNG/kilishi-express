import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Newsreader } from "next/font/google";
import { AppChrome } from "@/components/app-chrome";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-newsreader",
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
  title: "Kilishi Express | Fresh and Delightful Kilishi from Kaduna",
  description:
    "Order Kilishi Express spicy, tiger-nut, and honey beef jerky from Kaduna. Store pickup, nationwide Nigeria delivery, and worldwide shipping. Online orders open 24/7.",
  applicationName: "Kilishi Express",
  icons: {
    icon: "/images/logo-favicon.jpg",
  },
  openGraph: {
    title: "Kilishi Express (kXPFOODS.NG®)",
    description:
      "Fresh and Delightful. 100% Natural, Halal certified kilishi from Kaduna. Order online 24/7.",
    images: [
      {
        url: "/images/hero-kilishi-strip.jpg",
        width: 810,
        height: 1080,
        alt: "Spiced Kilishi Express kilishi strip held in hand",
      },
    ],
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F7FAF8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${ibmPlexSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-ink">
        <AppChrome>{children}</AppChrome>
      </body>
    </html>
  );
}
