"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";

const nav = [
  { href: "/#shop", label: "Shop" },
  { href: "/#wholesale", label: "Wholesale" },
  { href: "/#story", label: "Story" },
  { href: "/#contact", label: "Hours & Contact" },
];

export function Header() {
  const { itemCount, subtotal, openDrawer, ready } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-3">
          <Image
            src="/images/logo-kilishi-express-mark.jpg"
            alt="Kilishi Express"
            width={917}
            height={489}
            className="h-10 w-auto mix-blend-multiply"
            preload
          />
          <span className="sr-only">{brand.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center px-3 text-[15px] text-ink underline-offset-4 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border border-line bg-surface px-3 text-ink"
            aria-label={
              ready && itemCount > 0
                ? `Cart, ${itemCount} items, ${formatNaira(subtotal)}`
                : "Cart"
            }
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            {ready && itemCount > 0 ? (
              <span className="tabular-nums text-sm">{itemCount}</span>
            ) : null}
          </button>

          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center border border-line md:hidden"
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
          className="border-t border-line bg-surface px-4 py-2 md:hidden"
          aria-label="Mobile"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 items-center text-ink"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
