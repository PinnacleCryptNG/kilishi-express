"use client";

import { ChevronIcon } from "@/components/icons";
import { useEffect, useMemo, useState } from "react";
import {
  filterHeading,
  productInFilter,
  productMatchesQuery,
  shopFilters,
  startingPrice,
  type FilterId,
  type Product,
} from "@/lib/catalog";
import { useCatalogue } from "@/components/catalogue-context";
import { ProductCard, type CardShape } from "@/components/product-card";
import { useStorefront } from "@/components/storefront-context";

/** The full shop is laid out by hand; filtered and searched lists are even. */
const shapes: Record<string, CardShape> = {
  "ram-mutton": "wide",
  "beef-floss": "small",
  "chicken-floss": "small",
  "kuli-kuli": "wide",
  "suya-spice": "wide",
};

const isFlavour = (product: Product) => product.category === "regular";

type SortId = "featured" | "price-asc" | "price-desc";

export function ProductGrid() {
  const { filter, query, setFilter, setQuery } = useStorefront();
  const { products } = useCatalogue();
  const [sort, setSort] = useState<SortId>("featured");

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash === "#shop") setFilter("all");
    };
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [setFilter]);

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const inCategory = productInFilter(product, filter);
      // Bulk packs live on the wholesale price board; search still finds them.
      const bulk = product.category === "wholesale" || product.category === "bundles";
      if (bulk && !query.trim()) return false;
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
  }, [products, filter, query, sort]);

  const curated = filter === "all" && !query.trim() && sort === "featured";

  return (
    <section id="shop" className="roast relative pt-10 pb-32 text-white lg:pb-44">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-5xl sm:text-6xl lg:text-7xl">{filterHeading(filter)}</h2>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
            role="group"
            aria-label="Product categories"
          >
            {shopFilters.map((item) => {
              const selected = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  className={`min-h-12 shrink-0 rounded-xl px-5 text-lg font-extrabold ${
                    selected ? "bg-field text-ink" : "bg-roast-soft text-white hover:bg-white hover:text-ink"
                  }`}
                  onClick={() => {
                    setFilter(item.id as FilterId);
                    setQuery("");
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <label className="flex min-h-11 items-center gap-3 text-lg">
            Sort by
            <span className="relative">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortId)}
              className="min-h-12 appearance-none rounded-xl bg-roast-soft pr-11 pl-4 font-extrabold text-white"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Lowest price</option>
              <option value="price-desc">Highest price</option>
            </select>
            <ChevronIcon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2" />
            </span>
          </label>
        </div>

        {query.trim() ? (
          <p className="mt-5 text-lg" role="status">
            {visible.length} {visible.length === 1 ? "result" : "results"} for “{query.trim()}”.{" "}
            <button
              type="button"
              className="min-h-11 font-semibold underline underline-offset-4"
              onClick={() => setQuery("")}
            >
              Clear search
            </button>
          </p>
        ) : null}

        {visible.length === 0 ? (
          <p className="mt-10 text-xl">
            Nothing matches that. Try “honey”, “floss” or “suya”.
          </p>
        ) : (
          <>
            {curated ? (
              <div className="shop-grid shop-rail">
                {visible.filter(isFlavour).map((product) => (
                  <ProductCard key={product.id} product={product} shape="tall" />
                ))}
              </div>
            ) : null}
            <div className={curated ? "shop-grid shop-rest" : "shop-grid shop-grid-even"}>
              {(curated ? visible.filter((product) => !isFlavour(product)) : visible).map(
                (product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    shape={curated ? (shapes[product.id] ?? "small") : "tall"}
                  />
                ),
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
