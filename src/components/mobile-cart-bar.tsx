"use client";

import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";

export function MobileCartBar() {
  const { itemCount, subtotal, openDrawer, ready, drawerOpen } = useCart();

  if (!ready || itemCount === 0 || drawerOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-3 md:hidden">
      <button
        type="button"
        onClick={openDrawer}
        className="flex min-h-12 w-full items-center justify-between bg-accent px-4 text-white"
      >
        <span className="tabular-nums">
          {itemCount} {itemCount === 1 ? "item" : "items"}, {formatNaira(subtotal)}
        </span>
        <span>Review order</span>
      </button>
    </div>
  );
}
