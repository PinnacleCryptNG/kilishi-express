"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { KADUNA_FEE, mergeCatalogue, type LiveCatalogue, type Product } from "@/lib/catalog";

type Catalogue = { products: Product[]; getProduct: (id: string) => Product | undefined; kadunaFee: number };

const CatalogueContext = createContext<Catalogue | null>(null);

/** Hands every shop component the current prices, photos and stock. */
export function CatalogueProvider({ live, children }: { live: LiveCatalogue; children: ReactNode }) {
  const value = useMemo<Catalogue>(() => {
    const products = mergeCatalogue(live);
    return {
      products,
      getProduct: (id) => products.find((product) => product.id === id),
      kadunaFee: live.kadunaFee ?? KADUNA_FEE,
    };
  }, [live]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const context = useContext(CatalogueContext);
  if (!context) throw new Error("useCatalogue must be used within CatalogueProvider");
  return context;
}
