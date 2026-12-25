"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { productMatchesQuery, products, startingPrice } from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { useStorefront } from "@/components/storefront-context";

export function SearchModal() {
  const { searchOpen, searchNonce } = useStorefront();
  if (!searchOpen) return null;
  return <SearchDialog key={searchNonce} />;
}

function SearchDialog() {
  const { closeSearch, openQuickView, setFilter, setQuery } = useStorefront();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeSearch]);

  const results = useMemo(() => {
    if (!draft.trim()) return products.slice(0, 6);
    return products.filter((product) => productMatchesQuery(product, draft));
  }, [draft]);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-ink/40"
        aria-label="Close search"
        onClick={closeSearch}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        className="relative mx-auto mt-16 w-[min(100%-24px,640px)] border border-line bg-surface p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="search-title" className="text-2xl text-ink">
            Search the shop
          </h2>
          <button
            type="button"
            onClick={closeSearch}
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
            aria-label="Close search"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <label className="mt-4 flex min-h-12 items-center gap-2 border border-line px-3 focus-within:outline focus-within:outline-2 focus-within:outline-accent">
          <Search className="h-5 w-5 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search kilishi, floss, wholesale"
            className="min-h-11 w-full bg-transparent text-ink outline-none"
          />
        </label>
        <ul className="mt-4 max-h-[50vh] divide-y divide-line overflow-y-auto">
          {results.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                className="flex min-h-16 w-full items-center gap-3 py-3 text-left"
                onClick={() => {
                  closeSearch();
                  openQuickView(product.id);
                }}
              >
                {product.image ? (
                  <Image
                    src={product.image.src}
                    alt=""
                    width={48}
                    height={64}
                    className="h-16 w-12 object-cover"
                  />
                ) : (
                  <span className="flex h-16 w-12 items-center justify-center bg-surface-alt text-xs">
                    Pack
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-ink">{product.name}</span>
                  <span className="tabular-nums text-sm text-muted">
                    From {formatNaira(startingPrice(product))}
                    {product.category === "other" ? " / kg" : ""}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 items-center text-ink underline"
          onClick={() => {
            setFilter("all");
            setQuery(draft);
            closeSearch();
            document
              .getElementById("shop")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          View all matching products
        </button>
      </div>
    </div>
  );
}
