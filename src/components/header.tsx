"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import type { FilterId } from "@/lib/catalog";

const nav: { label: string; filter?: FilterId; href?: string }[] = [
  { label: "Shop All", filter: "all" },
  { label: "Beef Kilishi", filter: "regular" },
  { label: "Wholesale", filter: "wholesale" },
  { label: "Floss & Spices", filter: "other" },
  { label: "Our Story", href: "/#story" },
];

export function AnnouncementBar() {
  return (
    <div className="bg-accent text-white">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 text-center text-sm sm:px-6">
        <span>Online orders open 24/7</span>
        <span className="hidden sm:inline" aria-hidden="true">
          |
        </span>
        <span>Kaduna pickup Mon–Sun 10am–7pm</span>
        <span className="hidden sm:inline" aria-hidden="true">
          |
        </span>
        <span>Worldwide delivery</span>
      </p>
    </div>
  );
}

export function Header() {
  const { itemCount, subtotal, openDrawer, ready } = useCart();
  const { browseCollection, openSearch } = useStorefront();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center">
          <Image
            src="/images/logo-kilishi-express-mark.jpg"
            alt="Kilishi Express"
            width={917}
            height={489}
            className="h-10 w-auto mix-blend-multiply"
            preload
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {nav.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center px-3 text-[15px] text-ink underline-offset-4 hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className="inline-flex min-h-11 items-center px-3 text-[15px] text-ink underline-offset-4 hover:underline"
                onClick={() => browseCollection(item.filter ?? "all")}
              >
                {item.label}
              </button>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line"
            aria-label="Search products"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <a
            href={brand.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line"
            aria-label={`WhatsApp ${brand.whatsappDisplay}`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-line px-3"
            aria-label={
              ready && itemCount > 0
                ? `Bag, ${itemCount} items, ${formatNaira(subtotal)}`
                : "Bag"
            }
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            {ready && itemCount > 0 ? (
              <span className="tabular-nums inline-flex h-6 min-w-6 items-center justify-center bg-accent px-1 text-xs text-white">
                {itemCount}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-surface px-4 py-2 lg:hidden"
          aria-label="Mobile"
        >
          {nav.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="flex min-h-11 items-center text-ink"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className="flex min-h-11 w-full items-center text-left text-ink"
                onClick={() => {
                  browseCollection(item.filter ?? "all");
                  setMenuOpen(false);
                }}
              >
                {item.label}
              </button>
            ),
          )}
        </nav>
      ) : null}
    </header>
  );
}
