"use client";

import { useRef } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { useCart } from "@/components/cart-context";
import { resolvePrice, resolveWas, type Product } from "@/lib/catalog";
import { WasPrice } from "@/components/price";
import { toCartItem } from "@/lib/cart-item";
import { formatNaira } from "@/lib/format";

const FLY_MS = 620;

/** Sends a copy of the pack photo up to the order button in the header. */
function flyToOrder(from: HTMLElement | null) {
  const photo = from
    ?.closest("[data-fly-scope]")
    ?.querySelector<HTMLImageElement>("[data-fly] img, img[data-fly]");
  const target = document.querySelector("[data-order-target]");
  if (!photo || !target) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = photo.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const copy = document.createElement("img");
  copy.src = photo.currentSrc || photo.src;
  copy.alt = "";
  Object.assign(copy.style, {
    position: "fixed",
    left: `${start.left}px`,
    top: `${start.top}px`,
    width: `${start.width}px`,
    height: `${start.height}px`,
    objectFit: "contain",
    zIndex: "70",
    pointerEvents: "none",
  });
  document.body.append(copy);

  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height / 2 - (start.top + start.height / 2);
  const flight = copy.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: `translate(${x * 0.35}px, ${y * 0.75}px) scale(0.5) rotate(8deg)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.06) rotate(16deg)`, opacity: 0.6 },
    ],
    { duration: FLY_MS, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
  );
  flight.onfinish = flight.oncancel = () => copy.remove();
}

/** Add button that turns into a quantity stepper once the pack is in the order. */
export function OrderButton({
  product,
  selections,
  className = "bg-ink text-white",
  showPrice = true,
}: {
  product: Product;
  selections: Record<string, string>;
  className?: string;
  /** Off where the price already sits beside the button. */
  showPrice?: boolean;
}) {
  const { items, addItem, setQuantity } = useCart();
  const root = useRef<HTMLDivElement>(null);
  const item = toCartItem(product, selections);
  const quantity = items.find((entry) => entry.lineId === item.lineId)?.quantity ?? 0;
  const price = formatNaira(resolvePrice(product, selections));

  const soldOut = product.soldOut?.includes(item.lineId);

  const add = () => {
    addItem(item);
    flyToOrder(root.current);
  };

  return (
    <div ref={root} className={`order-button ${className}`}>
      {soldOut && quantity === 0 ? (
        <p className="order-add cursor-not-allowed justify-center opacity-70">Sold out</p>
      ) : quantity === 0 ? (
        <button
          type="button"
          onClick={add}
          className={`order-add ${showPrice ? "justify-between" : "justify-center"}`}
        >
          <span className="whitespace-nowrap">Add to order</span>
          {showPrice ? (
            <span className="text-right leading-tight tabular-nums">
              <WasPrice was={resolveWas(product, selections)} now={resolvePrice(product, selections)} className="block" />
              {price}
            </span>
          ) : null}
        </button>
      ) : (
        <>
          <button
            type="button"
            className="order-step"
            aria-label={`One less ${product.name}`}
            onClick={() => setQuantity(item.lineId, quantity - 1)}
          >
            <MinusIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="tabular-nums" aria-live="polite">
            {quantity}
            <span className="order-long"> in your order</span>
          </span>
          <button
            type="button"
            className="order-step"
            aria-label={`One more ${product.name}`}
            onClick={add}
          >
            <PlusIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
