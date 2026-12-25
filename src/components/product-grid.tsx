"use client";

import { useEffect, useMemo, useState } from "react";
import {
  categories,
  productMatchesQuery,
  products,
  startingPrice,
  type FilterId,
} from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { useStorefront } from "@/components/storefront-context";

type SortId = "featured" | "price-asc" | "price-desc";

export function ProductGrid() {
  const { filter, query, setFilter, setQuery } = useStorefront();
  const [sort, setSort] = useState<SortId>("featured");

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash === "#wholesale") setFilter("wholesale");
      if (hash === "#shop") setFilter("all");
    };
    window.addEventListener("hashchange", applyHash);
    const frame = window.requestAnimationFrame(applyHash);
    return () => {
      window.removeEventListener("hashchange", applyHash);
      window.cancelAnimationFrame(frame);
    };
  }, [setFilter]);

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const inCategory = filter === "all" || product.category === filter;
      const inSearch = !query.trim() || productMatchesQuery(product, query);
      return inCategory && inSearch;
    });
    const sorted = [...filtered];
    if (sort === "featured") {
      sorted.sort((a, b) => a.featuredRank - b.featuredRank);
    } else if (sort === "price-asc") {
      sorted.sort((a, b) => startingPrice(a) - startingPrice(b));
    } else {
      sorted.sort((a, b) => startingPrice(b) - startingPrice(a));
    }
    return sorted;
  }, [filter, query, sort]);

  return (
    <section id="shop" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-3xl text-ink">Shop Kilishi Express</h2>
          <p className="tabular-nums mt-2 text-muted">
            {visible.length} {visible.length === 1 ? "product" : "products"}
          </p>
        </div>
        <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortId)}
            className="min-h-11 border border-line bg-surface px-3"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </label>
      </div>

      <div
        className="mt-4 flex gap-2 overflow-x-auto pb-2"
        role="tablist"
        aria-label="Product categories"
      >
        {([{ id: "all", label: "All" }, ...categories] as {
          id: FilterId;
          label: string;
        }[]).map((item) => {
          const selected = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`min-h-11 min-w-11 shrink-0 border-b-2 px-3 text-[15px] ${
                selected
                  ? "border-accent text-ink"
                  : "border-transparent text-muted"
              }`}
              onClick={() => {
                setFilter(item.id);
                setQuery("");
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {query.trim() ? (
        <p className="mt-4 text-muted">
          Showing results for “{query.trim()}”.{" "}
          <button
            type="button"
            className="text-ink underline"
            onClick={() => setQuery("")}
          >
            Clear search
          </button>
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="mt-10 text-muted">No products match this filter.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
