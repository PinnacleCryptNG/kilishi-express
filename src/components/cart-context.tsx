"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useCatalogue } from "@/components/catalogue-context";
import { toCartItem } from "@/lib/cart-item";
import { currentLineId, selectionsFrom } from "@/lib/catalog";
import { CART_STORAGE_KEY } from "@/lib/brand";
import type { CartItem } from "@/lib/cart-types";
import { cartCount, cartSaved, cartSubtotal } from "@/lib/order";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  itemCount: number;
  subtotal: number;
  /** What the discount takes off. */
  saved: number;
  drawerOpen: boolean;
  lastAddedAt: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const listeners = new Set<() => void>();
const EMPTY_CART: CartItem[] = [];
let cachedRaw = "";
let cachedItems: CartItem[] = EMPTY_CART;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return EMPTY_CART;
    return parsed
      .filter(
        (item) =>
          item &&
          typeof item.lineId === "string" &&
          typeof item.unitPrice === "number" &&
          typeof item.quantity === "number",
      )
      .map((item) => ({ ...item, lineId: currentLineId(item.lineId) }));
  } catch {
    return EMPTY_CART;
  }
}

function getSnapshot(): CartItem[] {
  const raw = window.localStorage.getItem(CART_STORAGE_KEY) ?? "";
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = parseCart(raw);
  return cachedItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCart(items: CartItem[]) {
  const raw = JSON.stringify(items);
  window.localStorage.setItem(CART_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedItems = items;
  emit();
}

function subscribeReady() {
  return () => {};
}

function getReadySnapshot() {
  return true;
}

function getReadyServerSnapshot() {
  return false;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { getProduct } = useCatalogue();
  // A saved cart can be days old, so names and prices always come from today's shop.
  const items = useMemo(
    () =>
      stored.flatMap((item) => {
        const product = getProduct(item.productId);
        return product
          ? [{ ...toCartItem(product, selectionsFrom(item.lineId)), quantity: item.quantity }]
          : [];
      }),
    [stored, getProduct],
  );
  const ready = useSyncExternalStore(
    subscribeReady,
    getReadySnapshot,
    getReadyServerSnapshot,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      const current = getSnapshot();
      const existing = current.find((entry) => entry.lineId === item.lineId);
      const next = existing
        ? current.map((entry) =>
            entry.lineId === item.lineId
              ? { ...entry, quantity: entry.quantity + quantity }
              : entry,
          )
        : [...current, { ...item, quantity }];
      writeCart(next);
      setLastAddedAt(Date.now());
    },
    [],
  );

  const setQuantity = useCallback((lineId: string, quantity: number) => {
    writeCart(
      getSnapshot()
        .map((item) => (item.lineId === lineId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((lineId: string) => {
    writeCart(getSnapshot().filter((item) => item.lineId !== lineId));
  }, []);

  const clearCart = useCallback(() => writeCart([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      itemCount: cartCount(items),
      subtotal: cartSubtotal(items),
      saved: cartSaved(items),
      drawerOpen,
      lastAddedAt,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [items, ready, drawerOpen, lastAddedAt, addItem, setQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
