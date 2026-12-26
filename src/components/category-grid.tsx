"use client";

import { Beef, Boxes, Flame, Package, Soup, Wheat } from "lucide-react";
import { categoryCards, type FilterId } from "@/lib/catalog";
import { Reveal } from "@/components/reveal";
import { useStorefront } from "@/components/storefront-context";

const icons: Record<Exclude<FilterId, "all">, typeof Beef> = {
  regular: Beef,
  wholesale: Boxes,
  bundles: Package,
  ram: Flame,
  floss: Soup,
  pantry: Wheat,
};

export function CategoryGrid() {
  const { browseCollection } = useStorefront();

  return (
    <section id="categories" className="bg-bg py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <h2 className="font-display text-3xl font-bold text-ink">Shop by Category</h2>
          <p className="mt-2 text-muted">Find the pack size and flavour you want.</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categoryCards.map((card, index) => {
            const Icon = icons[card.id as Exclude<FilterId, "all">];
            return (
              <Reveal key={card.id} delay={index * 0.04}>
                <button
                  type="button"
                  onClick={() => browseCollection(card.id)}
                  className="flex h-full w-full flex-col rounded-2xl border border-line bg-surface-card p-5 text-left transition-all hover:border-accent hover:shadow-sm"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="mt-4 font-display text-base font-semibold text-ink">
                    {card.title}
                  </span>
                  <span className="mt-1 text-sm text-muted">{card.subtitle}</span>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
