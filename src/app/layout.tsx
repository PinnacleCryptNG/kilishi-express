import type { Metadata, Viewport } from "next";
import { Alegreya_Sans, Sansita } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Heavy and slanted, like the lettering of the Kilishi Express logo.
const sansita = Sansita({
  subsets: ["latin"],
  weight: "900",
  style: "italic",
  display: "swap",
  variable: "--font-sansita",
});

// latin-ext carries the naira sign.
const alegreya = Alegreya_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "800"],
  display: "swap",
  variable: "--font-alegreya",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kilishi Express | Kaduna kilishi, packed fresh to order",
    template: "%s | Kilishi Express",
  },
  description:
    "Order spicy, honey and tiger nut kilishi from Kaduna, plus ram, mutton, meat floss and suya spice. Halal-certified, delivered across Nigeria and worldwide.",
  applicationName: "Kilishi Express",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    siteName: "Kilishi Express",
    title: "Kilishi Express | Kaduna kilishi, packed fresh to order",
    description: "Spicy, honey and tiger nut kilishi from Kaduna. Delivered across Nigeria and worldwide.",
    locale: "en_NG",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-flavour="spicy"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${sansita.variable} ${alegreya.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
