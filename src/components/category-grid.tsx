"use client";

import { categoryCards, type FilterId } from "@/lib/catalog";
import { ScrollReveal } from "@/components/scroll-reveal";
import { useStorefront } from "@/components/storefront-context";
import {
  BeefPackIcon,
  BulkCrateIcon,
  FlossJarIcon,
  MuttonCutIcon,
  ResellerBundleIcon,
  SpiceMortarIcon,
} from "@/components/BrandIcons";

const icons = {
  regular: BeefPackIcon,
  wholesale: BulkCrateIcon,
  bundles: ResellerBundleIcon,
  ram: MuttonCutIcon,
  floss: FlossJarIcon,
  pantry: SpiceMortarIcon,
} as const;

export function CategoryGrid() {
  const { browseCollection } = useStorefront();

  return (
    <section id="categories" className="bg-bg py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div data-reveal>
            <h2 className="font-display text-3xl font-bold text-ink">Shop by pack</h2>
            <p className="mt-2 text-muted">Pick a size, flavour, or bulk box.</p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {categoryCards.map((card) => {
              const Icon = icons[card.id as Exclude<FilterId, "all">];
              return (
                <button
                  key={card.id}
                  type="button"
                  data-reveal
                  onClick={() => browseCollection(card.id)}
                  className="flex h-full w-full flex-col rounded-2xl border border-line bg-surface-card p-4 text-left"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-ink">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="mt-3 font-display text-base font-semibold text-ink">
                    {card.title}
                  </span>
                  <span className="mt-1 text-sm text-muted">{card.subtitle}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
