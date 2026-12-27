import type { Metadata, Viewport } from "next";
import { Sofia_Sans } from "next/font/google";
import localFont from "next/font/local";
import { siteUrl } from "@/lib/site";
import "./globals.css";

// Tall, heavy and slanted like the logo. It is a narrow face, so it is drawn
// larger to fill the same width as the text around it.
const display = localFont({
  src: "../fonts/sofia-extra-condensed-900-italic.woff2",
  weight: "900",
  style: "italic",
  display: "swap",
  variable: "--font-heading",
  declarations: [{ prop: "size-adjust", value: "134%" }],
  adjustFontFallback: false,
});

// Neither face has a naira sign, so one is carried here for every price.
const naira = localFont({
  src: [
    { path: "../assets/fonts/naira-500.ttf", weight: "500" },
    { path: "../assets/fonts/naira-800.ttf", weight: "800" },
  ],
  display: "swap",
  variable: "--font-naira",
  declarations: [{ prop: "unicode-range", value: "U+20A6" }],
  adjustFontFallback: false,
});

// The same sign for the big slanted numbers, drawn from the display face's own N.
const nairaBig = localFont({
  src: "../fonts/naira-extra-condensed-900-italic.woff2",
  weight: "900",
  style: "italic",
  display: "swap",
  variable: "--font-naira-big",
  declarations: [
    { prop: "unicode-range", value: "U+20A6" },
    { prop: "size-adjust", value: "134%" },
  ],
  adjustFontFallback: false,
});

const text = Sofia_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "800"],
  display: "swap",
  variable: "--font-text",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kilishi Express | Kaduna kilishi, delivered worldwide",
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
    title: "Kilishi Express | Kaduna kilishi, delivered worldwide",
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
      className={`${display.variable} ${text.variable} ${naira.variable} ${nairaBig.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg font-sans text-ink">
        {children}
      </body>
    </html>
  );
}
