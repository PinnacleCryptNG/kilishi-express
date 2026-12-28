"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BagIcon, ChevronIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { formatNaira } from "@/lib/format";
import {
  productMatchesQuery,
  soldBy,
  startingPrice,
} from "@/lib/catalog";
import { productHref } from "@/lib/product-pages";
import { useCatalogue } from "@/components/catalogue-context";
import { useCart } from "@/components/cart-context";
import { useStorefront } from "@/components/storefront-context";
import { BrandLogo } from "@/components/brand-logo";
import { MobileNav } from "@/components/mobile-nav";
import { ShopMenu } from "@/components/shop-menu";
import { Tear } from "@/components/tear";

const nav = [
  { id: "shop", label: "Shop" },
  { id: "wholesale", label: "Wholesale" },
  { id: "story", label: "Our kilishi" },
  { id: "contact", label: "Visit us" },
];

function SearchField({
  compact = false,
  autoFocus = false,
  onDone,
}: {
  compact?: boolean;
  autoFocus?: boolean;
  onDone: () => void;
}) {
  const { showShop, setFilter, setQuery } = useStorefront();
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { products } = useCatalogue();
  const results = useMemo(() => {
    if (!draft.trim()) return [];
    return products.filter((product) => productMatchesQuery(product, draft)).slice(0, 6);
  }, [products, draft]);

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
    onDone();
    showShop();
  };

  return (
    <div ref={wrapRef} className={`relative ${compact ? "w-full" : "w-full max-w-sm"}`}>
      <form
        className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-transparent bg-surface px-3 focus-within:border-ink"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch();
        }}
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          value={draft}
          autoFocus={autoFocus}
          onChange={(event) => {
            setDraft(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search kilishi, floss, wholesale"
          className="min-h-11 w-full bg-transparent text-base text-ink outline-none placeholder:text-muted"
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
              <li className="px-4 py-3 text-sm text-muted">Nothing matches that. Try “honey” or “floss”.</li>
            ) : (
              results.map((product) => (
                <li key={product.id}>
                  <Link
                    href={productHref(product.id)}
                    className="flex min-h-14 w-full items-center gap-3 px-3 py-2 text-left hover:bg-surface"
                    onClick={onDone}
                  >
                    <Image
                      src={product.image.src}
                      alt=""
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-lg bg-photo object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {product.name}
                      </span>
                      <span className="tabular-nums text-xs text-muted">
                        From {formatNaira(startingPrice(product))}
                        {soldBy(product) === "kg" ? " / kg" : ""}
                      </span>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** Which section the visitor is in, so the header can mark it. */
function useCurrentSection() {
  const pathname = usePathname();
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setCurrent((now) =>
            entry.isIntersecting ? entry.target.id : now === entry.target.id ? "" : now,
          );
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    nav.forEach((item) => {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    });
    return () => {
      observer.disconnect();
      setCurrent("");
    };
  }, [pathname]);
  return pathname.startsWith("/shop/") ? "shop" : current;
}

export function Header() {
  const { itemCount, subtotal, openDrawer, ready, lastAddedAt } = useCart();
  const reduceMotion = useReducedMotion();
  const current = useCurrentSection();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<"shop" | "search" | null>(null);
  const root = useRef<HTMLElement>(null);
  const filled = ready && itemCount > 0;

  useEffect(() => {
    if (!panel) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [panel]);

  const toggle = (next: "shop" | "search") =>
    setPanel((open) => (open === next ? null : next));

  return (
    <header ref={root} className="sticky top-0 z-40 bg-bg">
      <div className="relative z-20 mx-auto grid h-[4.5rem] max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
        <div className="flex items-center">
          <button
            type="button"
            className="-ml-2 inline-flex h-12 w-12 items-center justify-center rounded-xl text-ink lg:hidden"
            aria-expanded={menuOpen}
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon className="h-7 w-7" aria-hidden="true" />
          </button>
          <nav className="-ml-4 hidden items-center lg:flex" aria-label="Primary">
            {nav.map((item) =>
              item.id === "shop" ? (
                <button
                  key={item.id}
                  type="button"
                  className="nav-link"
                  aria-expanded={panel === "shop"}
                  aria-controls="shop-menu"
                  data-current={current === "shop" || panel === "shop" ? "" : undefined}
                  onClick={() => toggle("shop")}
                >
                  <NavTear />
                  {item.label}
                  <ChevronIcon
                    className={`h-5 w-5 transition-transform duration-200 ${panel === "shop" ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <Link
                  key={item.id}
                  href={`/#${item.id}`}
                  className="nav-link"
                  aria-current={current === item.id ? "true" : undefined}
                  data-current={current === item.id ? "" : undefined}
                  onClick={() => setPanel(null)}
                >
                  <NavTear />
                  {item.label}
                </Link>
              ),
            )}
          </nav>
        </div>

        <Link href="/" className="flex min-h-11 items-center" aria-label="Kilishi Express home">
          <BrandLogo />
        </Link>

        <div className="flex items-center justify-end gap-1 lg:gap-2">
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-ink hover:bg-surface"
            aria-expanded={panel === "search"}
            aria-controls="site-search"
            aria-label={panel === "search" ? "Close search" : "Search"}
            onClick={() => toggle("search")}
          >
            {panel === "search" ? (
              <CloseIcon className="h-6 w-6" aria-hidden="true" />
            ) : (
              <SearchIcon className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={openDrawer}
            data-order-target
            className="order-tab"
            aria-label={
              filled
                ? `Your order, ${itemCount} items, ${formatNaira(subtotal)}`
                : "Your order"
            }
          >
            <BagIcon className="h-6 w-6" aria-hidden="true" />
            <span className="tabular-nums hidden sm:inline">
              {filled ? formatNaira(subtotal) : "Your order"}
            </span>
            <AnimatePresence>
              {filled ? (
                <motion.span
                  key={lastAddedAt || itemCount}
                  className="order-count tabular-nums"
                  initial={reduceMotion ? false : { scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.25, delay: reduceMotion ? 0 : 0.4 }}
                >
                  {itemCount}
                </motion.span>
              ) : null}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {panel === "search" ? (
        <div id="site-search" className="relative z-20 mx-auto max-w-2xl px-4 pb-3 sm:px-6">
          <SearchField compact autoFocus onDone={() => setPanel(null)} />
        </div>
      ) : null}

      <div className="absolute inset-x-0 top-full">
        <Tear side="top" seed={11} fibre={false} className="text-bg" />
      </div>

      {panel === "shop" ? <ShopMenu onClose={() => setPanel(null)} /> : null}

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}

/** Scrap of label paper behind the nav item, in the chosen flavour's colour. */
function NavTear() {
  return (
    <svg className="nav-tear" viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 6 14 3 27 6 41 2 58 5 73 2 88 5 103 2 117 6 115 15 119 23 116 32 118 40 104 42 90 39 76 43 60 40 44 43 30 39 16 42 2 39 5 29 1 20Z"
      />
    </svg>
  );
}
