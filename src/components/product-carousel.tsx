"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";

/** Packs shown on each side of the front one. */
const REACH = 2;

/** Where a card sits for its distance from the front; fractions are mid-swipe. */
function place(distance: number) {
  const away = Math.abs(distance);
  const near = Math.min(away, REACH + 1);
  return {
    "--x": distance * (1 - near * 0.07),
    "--scale": 1 - near * 0.13,
    "--turn": `${Math.max(-1, Math.min(1, distance)) * -14}deg`,
    "--shade": Math.min(0.62, near * 0.34),
    "--near": near,
    "--z": 10 - Math.round(near * 2),
  } as CSSProperties;
}

export function ProductCarousel({ products }: { products: Product[] }) {
  const [front, setFront] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; step: number } | null>(null);
  const moved = useRef(false);
  /** Read on release: a quick flick can end before the last move is drawn. */
  const pulled = useRef(0);
  const count = products.length;
  const current = products[front % count];

  const go = (index: number) => setFront(((index % count) + count) % count);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const card = event.currentTarget.querySelector(".carousel-card");
    start.current = { x: event.clientX, y: event.clientY, step: (card?.clientWidth ?? 320) * 0.7 };
    moved.current = false;
    pulled.current = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current) {
      // The row drifts with the cursor, the back cards further than the front one.
      if (event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--drift", (1 - ((event.clientX - box.left) / box.width) * 2).toFixed(3));
      return;
    }
    const x = event.clientX - start.current.x;
    if (!moved.current) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(event.clientY - start.current.y)) return;
      moved.current = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    pulled.current = Math.max(-1.4, Math.min(1.4, x / start.current.step));
    setDrag(pulled.current);
  };

  const finish = (settle: boolean) => {
    if (!start.current) return;
    start.current = null;
    if (settle && moved.current && Math.abs(pulled.current) > 0.18) go(front - Math.sign(pulled.current));
    // Only the click that ends this swipe is ignored, never a later one.
    setTimeout(() => {
      moved.current = false;
    });
    setDragging(false);
    setDrag(0);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") go(front + 1);
    else if (event.key === "ArrowLeft") go(front - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Our packs">
      <div
        className="carousel"
        data-dragging={dragging ? "" : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => finish(true)}
        onPointerCancel={() => finish(false)}
        onPointerLeave={(event) => event.currentTarget.style.removeProperty("--drift")}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          // The end of a swipe is not a press.
          if (!moved.current) return;
          moved.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <div className="carousel-track">
          {products.map((product, index) => {
            // The shortest way round, so the row never runs out.
            const offset = ((index - front + count + Math.floor(count / 2)) % count) - Math.floor(count / 2);
            const isFront = offset === 0;
            return (
              <div
                key={product.id}
                className="carousel-card"
                data-far={Math.abs(offset + drag) > REACH + 0.5 ? "" : undefined}
                style={place(offset + drag)}
              >
                <div className="grid" inert={!isFront}>
                  <ProductCard product={product} shape="show" front={isFront} />
                </div>
                {isFront ? null : (
                  <button
                    type="button"
                    tabIndex={-1}
                    className="carousel-shade"
                    aria-label={`Show ${product.name}`}
                    onClick={() => go(index)}
                  />
                )}
              </div>
            );
          })}
        </div>
        <button type="button" className="carousel-arrow left-(--edge)" aria-label="Previous pack" onClick={() => go(front - 1)} onKeyDown={onKeyDown}>
          <ChevronIcon className="h-6 w-6 rotate-90" aria-hidden="true" />
        </button>
        <button type="button" className="carousel-arrow right-(--edge)" aria-label="Next pack" onClick={() => go(front + 1)} onKeyDown={onKeyDown}>
          <ChevronIcon className="h-6 w-6 -rotate-90" aria-hidden="true" />
        </button>
      </div>

      <p className="carousel-count" aria-live="polite">
        <span className="sr-only">{current.name}, </span>
        {(front % count) + 1} of {count}
      </p>
    </div>
  );
}
