"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { KADUNA_FEE, mergeCatalogue, type LiveCatalogue, type Product } from "@/lib/catalog";
import { runningSale, type Sale } from "@/lib/sale";

type Catalogue = {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  kadunaFee: number;
  /** The discount running now, already taken off every price here. */
  sale: Sale | null;
  /** Asks the server again, for when checkout finds a different price. */
  recheckSale: () => void;
};

const CatalogueContext = createContext<Catalogue | null>(null);

/**
 * A page can be older than the discount's start or end, so it checks with the
 * server when it opens, when someone comes back to it, and at the moment it changes.
 */
function useSale(live: LiveCatalogue): [Sale | null, () => void] {
  const planned = live.sale ? `${live.sale.percent} ${live.sale.startsAt} ${live.sale.endsAt}` : "";
  const [checked, setChecked] = useState<{ planned: string; sale: Sale | null } | null>(null);

  const [asked, setAsked] = useState(0);
  const recheck = useCallback(() => setAsked((count) => count + 1), []);

  useEffect(() => {
    if (!planned) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    const check = async () => {
      clearTimeout(timer);
      try {
        const reply = (await (await fetch("/sale", { cache: "no-store" })).json()) as { sale: Sale | null; next: number | null };
        if (gone) return;
        setChecked({ planned, sale: reply.sale });
        clearTimeout(timer);
        if (reply.next != null) timer = setTimeout(check, Math.min(reply.next + 1000, 86_400_000));
      } catch {
        // Offline: the page keeps what it has, and checkout still checks the price.
      }
    };
    const back = () => {
      if (document.visibilityState === "visible") void check();
    };
    void check();
    document.addEventListener("visibilitychange", back);
    return () => {
      gone = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, [planned, live, asked]);

  const sale = checked?.planned === planned ? checked.sale : runningSale(live.sale);
  return [planned ? sale : null, recheck];
}

/** Hands every shop component the current prices, photos and stock. */
export function CatalogueProvider({ live, children }: { live: LiveCatalogue; children: ReactNode }) {
  const [sale, recheckSale] = useSale(live);
  const value = useMemo<Catalogue>(() => {
    const products = mergeCatalogue(live, sale?.percent ?? 0);
    return {
      products,
      getProduct: (id) => products.find((product) => product.id === id),
      kadunaFee: live.kadunaFee ?? KADUNA_FEE,
      sale,
      recheckSale,
    };
  }, [live, sale, recheckSale]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  const context = useContext(CatalogueContext);
  if (!context) throw new Error("useCatalogue must be used within CatalogueProvider");
  return context;
}
