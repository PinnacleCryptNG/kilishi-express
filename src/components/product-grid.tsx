"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  productInFilter,
  productMatchesQuery,
  products,
  shopFilters,
  startingPrice,
  type FilterId,
} from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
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
    <section id="shop" className="scroll-mt-24 bg-bg px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-4xl text-ink md:text-5xl">Shop</h2>
            <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
              Sort
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortId)}
                className="min-h-11 border border-line bg-bg px-3"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </label>
          </div>
        </Reveal>

        <div
          className="mt-8 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Product categories"
        >
          {shopFilters.map((item) => {
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`relative min-h-11 min-w-11 shrink-0 px-4 text-[15px] ${
                  selected ? "text-on-dark" : "text-muted"
                }`}
                onClick={() => {
                  setFilter(item.id as FilterId);
                  setQuery("");
                }}
              >
                {selected ? (
                  <motion.span
                    layoutId="category-pill"
                    className="absolute inset-0 bg-accent"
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
              className="text-ink underline"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          </p>
        ) : null}

        {visible.length === 0 ? (
          <p className="mt-10 text-muted">No products match this filter.</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3">
            {visible.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 0.045}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
