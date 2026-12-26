"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  filterHeading,
  productInFilter,
  productMatchesQuery,
  products,
  shopFilters,
  startingPrice,
  type FilterId,
} from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { ScrollReveal } from "@/components/scroll-reveal";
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
      const inCategory = productInFilter(product, filter);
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
    <section id="shop" className="bg-surface py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div data-reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold text-ink">
                {filterHeading(filter)}
              </h2>
              <p className="mt-2 text-muted">
                Popular packs worth taking a closer look at.
              </p>
            </div>
            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              Sort
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortId)}
                className="min-h-11 rounded-xl border border-line bg-surface-card px-3"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </ScrollReveal>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Product categories">
          {shopFilters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`relative min-h-11 rounded-full px-4 text-sm font-medium ${
                  selected ? "text-white" : "bg-surface-card text-ink"
                }`}
                onClick={() => {
                  setFilter(item.id as FilterId);
                  setQuery("");
                }}
              >
                {selected ? (
                  <motion.span
                    layoutId="activeCategoryPill"
                    className="absolute inset-0 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {query.trim() ? (
          <p className="mt-4 text-muted">
            Results for “{query.trim()}”.{" "}
            <button
              type="button"
              className="font-medium text-ink underline"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          </p>
        ) : null}

        {visible.length === 0 ? (
          <p className="mt-10 text-muted">No products match this filter.</p>
        ) : (
          <ScrollReveal
            watch={`${filter}-${sort}-${query}-${visible.map((product) => product.id).join(",")}`}
            className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
          >
            {visible.map((product) => (
              <div key={product.id} data-reveal className="h-full">
                <ProductCard product={product} />
              </div>
            ))}
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
