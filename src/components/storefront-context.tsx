"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { FilterId } from "@/lib/catalog";

type StorefrontContextValue = {
  filter: FilterId;
  query: string;
  setFilter: (filter: FilterId) => void;
  setQuery: (query: string) => void;
  /** Brings the shop shelf into view, from whichever page this is. */
  showShop: () => void;
  browseCollection: (filter: FilterId) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const showShop = useCallback(() => {
    if (pathname !== "/") {
      router.push("/#shop");
      return;
    }
    window.history.replaceState(null, "", "/#shop");
    window.requestAnimationFrame(() => {
      // Follows the page's own scroll-behavior, which respects reduced motion.
      document.getElementById("shop")?.scrollIntoView();
    });
  }, [pathname, router]);

  const browseCollection = useCallback(
    (next: FilterId) => {
      setFilter(next);
      setQuery("");
      showShop();
    },
    [showShop],
  );

  const value = useMemo<StorefrontContextValue>(
    () => ({
      filter,
      query,
      setFilter,
      setQuery,
      showShop,
      browseCollection,
    }),
    [filter, query, showShop, browseCollection],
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
