"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { FilterId } from "@/lib/catalog";

type StorefrontContextValue = {
  filter: FilterId;
  query: string;
  quickViewId: string | null;
  setFilter: (filter: FilterId) => void;
  setQuery: (query: string) => void;
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  browseCollection: (filter: FilterId) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [quickViewId, setQuickViewId] = useState<string | null>(null);

  const browseCollection = useCallback((next: FilterId) => {
    setFilter(next);
    setQuery("");
    window.history.replaceState(null, "", "/#shop");
    window.requestAnimationFrame(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  const value = useMemo<StorefrontContextValue>(
    () => ({
      filter,
      query,
      quickViewId,
      setFilter,
      setQuery,
      openQuickView: (productId: string) => setQuickViewId(productId),
      closeQuickView: () => setQuickViewId(null),
      browseCollection,
    }),
    [filter, query, quickViewId, browseCollection],
  );

  return (
    <StorefrontContext.Provider value={value}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error("useStorefront must be used within StorefrontProvider");
  }
  return context;
}
