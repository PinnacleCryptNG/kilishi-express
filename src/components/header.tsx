"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { brand } from "@/lib/brand";
import {
  productMatchesQuery,
  products,
  startingPrice,
  type FilterId,
} from "@/lib/catalog";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import { BrandLogo } from "@/components/brand-logo";
import { WhatsAppIcon } from "@/components/BrandIcons";
import { IconLink } from "@/components/social-links";

const nav: { label: string; href?: string; filter?: FilterId; target?: string }[] = [
  { label: "Shop", filter: "all" },
  { label: "Categories", target: "categories" },
  { label: "Wholesale", href: "/#wholesale" },
  { label: "Our Story", href: "/#story" },
];

export function AnnouncementBar() {
  return (
    <div className="bg-surface-dark text-on-dark">
      <p className="mx-auto flex h-9 max-w-6xl items-center justify-center px-3 text-center text-[11px] leading-none sm:px-6 sm:text-sm">
        Fresh and Delightful. Open 24/7 — Worldwide Delivery from Kaduna.
      </p>
    </div>
  );
}

function SearchField({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { openQuickView, setFilter, setQuery } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!draft.trim()) return [];
    return products.filter((product) => productMatchesQuery(product, draft)).slice(0, 6);
  }, [draft]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  const applySearch = () => {
    setFilter("all");
    setQuery(draft);
    setOpen(false);
    document.getElementById("shop")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div ref={wrapRef} className={`relative ${compact ? "w-full" : "w-full max-w-sm"}`}>
      <form
        className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch();
        }}
      >
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search kilishi, floss, wholesale..."
          className="min-h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          aria-label="Search products"
        />
      </form>
      <AnimatePresence>
        {open && draft.trim() ? (
          <motion.ul
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 6 }}
            className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface-card shadow-md"
          >
            {results.length === 0 ? (
              <li className="px-4 py-3 text-sm text-muted">No matching products.</li>
            ) : (
              results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface"
                    onClick={() => {
                      setOpen(false);
                      setDraft("");
                      openQuickView(product.id);
                    }}
                  >
                    <Image
                      src={product.image.src}
                      alt=""
                      width={40}
                      height={50}
                      className="h-12 w-10 rounded-lg bg-photo object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {product.name}
                      </span>
                      <span className="tabular-nums text-xs text-muted">
                        From {formatNaira(startingPrice(product))}
                        {product.category === "other" ? " / kg" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))
            )}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const { itemCount, subtotal, openDrawer, ready, lastAddedAt } = useCart();
  const { browseCollection } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (item: (typeof nav)[number]) => {
    if (item.filter) {
      browseCollection(item.filter);
      return;
    }
    if (item.target) {
      document.getElementById(item.target)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="relative mx-auto flex h-[4.5rem] max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-ink lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link
          href="/"
          className="absolute left-1/2 flex min-h-11 -translate-x-1/2 items-center lg:static lg:mr-2 lg:translate-x-0"
          aria-label="Kilishi Express home"
        >
          <BrandLogo variant="light" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {nav.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-ink"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-ink"
                onClick={() => go(item)}
              >
                {item.label}
              </button>
            ),
          )}
        </nav>

        <div className="ml-auto hidden flex-1 justify-end lg:flex">
          <SearchField />
        </div>

        <div className="ml-auto flex items-center lg:ml-2">
          <IconLink href={brand.whatsappUrl} label="Order on WhatsApp" external>
            <WhatsAppIcon className="h-5 w-5" />
          </IconLink>
        <button
          type="button"
          onClick={openDrawer}
          className="relative inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-ink"
          aria-label={
            ready && itemCount > 0
              ? `Cart, ${itemCount} items, ${formatNaira(subtotal)}`
              : "Cart"
          }
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span className="hidden text-sm font-medium sm:inline">Cart</span>
          <AnimatePresence>
            {ready && itemCount > 0 ? (
              <motion.span
                key={lastAddedAt || itemCount}
                className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white"
                initial={reduceMotion ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 520, damping: 22 }}
              >
                {itemCount}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>
        </div>
      </div>

      <div className="border-t border-line px-4 py-2 lg:hidden">
        <SearchField compact />
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          className="border-t border-line bg-bg px-4 py-2 lg:hidden"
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
                  go(item);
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
