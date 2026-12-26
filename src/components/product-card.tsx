"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  cardPriceLabel,
  defaultSelections,
  resolvePrice,
  type Product,
} from "@/lib/catalog";
import { flavourFor } from "@/lib/flavours";
import { looks } from "@/lib/looks";
import { formatNaira } from "@/lib/format";
import { OptionPills } from "@/components/option-pills";
import { OrderButton } from "@/components/order-button";
import { productHref } from "@/lib/product-pages";

export type CardShape = "tall" | "wide" | "small";

export function ProductCard({ product, shape }: { product: Product; shape: CardShape }) {
  const href = productHref(product.id);
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const flavour = flavourFor(product.id);
  const look = looks[product.id];
  // Weights with five steps don't fit as pills, so those open the full sheet.
  const inline = product.optionGroups.every((group) => group.choices.length <= 3);

  // Toppings burst out once, when the card is properly in view.
  useEffect(() => {
    if (!root.current || !flavour) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.45 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [flavour]);

  return (
    <article
      ref={root}
      data-fly-scope
      data-flavour={flavour?.id}
      data-tone={look?.tone}
      data-on={seen ? "" : undefined}
      className={`pack pack-${shape}`}
    >
      <Link href={href} className="pack-photo" tabIndex={-1} aria-hidden="true">
        {flavour ? (
          <>
            <span className="pack-word" aria-hidden="true">
              {flavour.label}
            </span>
            {[0, 1].map((slot) => (
              <Image
                key={slot}
                src={flavour.topping.src}
                alt=""
                width={flavour.topping.width}
                height={flavour.topping.height}
                sizes="180px"
                className="pack-topping"
              />
            ))}
          </>
        ) : null}
        <Image
          data-fly
          src={product.photo ?? flavour?.pouch ?? look?.src ?? product.image.src}
          alt={product.image.alt}
          width={look?.width ?? 590}
          height={look?.height ?? 902}
          sizes="(max-width: 640px) 70vw, 420px"
          className={product.photo ? "pack-image rounded-2xl" : "pack-image"}
        />
      </Link>

      <div className="pack-body">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
          <h3 className="pack-name">
            <Link href={href} prefetch className="-my-1.5 inline-block py-1.5 underline-offset-4 hover:underline">
              {product.name}
            </Link>
          </h3>
          <p className="pack-price tabular-nums">
            {inline && product.optionGroups.length > 0
              ? formatNaira(resolvePrice(product, selections))
              : cardPriceLabel(product, formatNaira)}
          </p>
        </div>
        {shape === "wide" ? (
          <p className="mt-1">{product.summary}</p>
        ) : null}
        {inline && product.optionGroups.length > 0 ? (
          <div className="mt-3">
            <OptionPills
              groups={product.optionGroups}
              selections={selections}
              onChange={(group, choice) =>
                setSelections((current) => ({ ...current, [group]: choice }))
              }
            />
          </div>
        ) : null}
        <div className="mt-auto pt-3">
          {inline ? (
            <OrderButton product={product} selections={selections} showPrice={false} />
          ) : (
            <Link href={href} className="order-button order-add justify-center bg-ink text-white">
              Choose weight
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
