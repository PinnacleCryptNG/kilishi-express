"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, MessageCircle, Search, ShoppingBag, X } from "lucide-react";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import {
  productMatchesQuery,
  products,
  startingPrice,
  type FilterId,
} from "@/lib/catalog";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";

const nav: { label: string; filter?: FilterId; href?: string }[] = [
  { label: "Shop", filter: "all" },
  { label: "Wholesale", filter: "wholesale" },
  { label: "Our Story", href: "/#story" },
];

export function AnnouncementBar() {
  return (
    <div className="bg-surface-dark text-on-dark">
      <p className="mx-auto flex h-9 max-w-6xl items-center justify-center px-4 text-center text-sm sm:px-6">
        Fresh from Kaduna — open 24/7 with worldwide delivery.
      </p>
    </div>
  );
}

export function Header() {
  const { itemCount, subtotal, openDrawer, ready, lastAddedAt } = useCart();
  const { browseCollection, openQuickView, setFilter, setQuery } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const results = useMemo(() => {
    if (!draft.trim()) return products.slice(0, 5);
    return products.filter((product) => productMatchesQuery(product, draft)).slice(0, 6);
  }, [draft]);

  const applySearch = () => {
    setFilter("all");
    setQuery(draft);
    setSearchOpen(false);
    setMenuOpen(false);
    document.getElementById("shop")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-bg transition-[border-color,background-color] duration-200 ${
        scrolled ? "border-b border-line" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6">
        <Link href="/" className="flex min-h-11 items-center">
          <Image
            src="/images/studio/logo-clean.png"
            alt="Kilishi Express"
            width={883}
            height={456}
            className="h-9 w-auto"
            preload
          />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {nav.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center px-3 text-[15px] text-ink"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className="inline-flex min-h-11 items-center px-3 text-[15px] text-ink"
                onClick={() => browseCollection(item.filter ?? "all")}
              >
                {item.label}
              </button>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink"
            aria-expanded={searchOpen}
            aria-controls="header-search"
            aria-label={searchOpen ? "Close search" : "Search products"}
          >
            {searchOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Search className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <a
            href={brand.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink"
            aria-label={`WhatsApp ${brand.whatsappDisplay}`}
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex min-h-11 min-w-12 items-center justify-center pr-1 text-ink"
            aria-label={
              ready && itemCount > 0
                ? `Bag, ${itemCount} items, ${formatNaira(subtotal)}`
                : "Bag"
            }
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <AnimatePresence>
              {ready && itemCount > 0 ? (
                <motion.span
                  key={lastAddedAt || itemCount}
                  className="tabular-nums absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center bg-accent px-1 text-[11px] text-on-dark"
                  initial={reduceMotion ? false : { scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 520, damping: 22 }}
                >
                  {itemCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-ink md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen ? (
          <motion.div
            id="header-search"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="overflow-hidden border-t border-line"
          >
            <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
              <form
                className="flex min-h-12 items-center gap-2 border border-line px-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  applySearch();
                }}
              >
                <Search className="h-5 w-5 text-muted" aria-hidden="true" />
                <input
                  ref={searchRef}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Search kilishi, floss, wholesale"
                  className="min-h-11 w-full bg-transparent text-ink outline-none"
                  aria-label="Search products"
                />
              </form>
              <ul className="mt-2">
                {results.map((product) => (
                  <li key={product.id}>
                    <button
                      type="button"
                      className="flex min-h-14 w-full items-center gap-3 py-2 text-left"
                      onClick={() => {
                        setSearchOpen(false);
                        openQuickView(product.id);
                      }}
                    >
                      <Image
                        src={product.image.src}
                        alt=""
                        width={40}
                        height={50}
                        className="h-12 w-10 bg-surface object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-ink">{product.name}</span>
                        <span className="tabular-nums text-sm text-muted">
                          From {formatNaira(startingPrice(product))}
                          {product.category === "other" ? " / kg" : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-bg px-4 py-2 md:hidden"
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
