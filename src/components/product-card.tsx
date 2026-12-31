"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  cardPriceLabel,
  defaultSelections,
  resolvePrice,
  resolveWas,
  startingPrice,
  startingWas,
  type Product,
} from "@/lib/catalog";
import { flavourFor } from "@/lib/flavours";
import { looks } from "@/lib/looks";
import { WasPrice } from "@/components/price";
import { formatNaira } from "@/lib/format";
import { OptionPills } from "@/components/option-pills";
import { OrderButton } from "@/components/order-button";
import { WholeWords } from "@/components/whole-words";
import { productHref } from "@/lib/product-pages";

export type CardShape = "tall" | "show";

export function ProductCard({
  product,
  shape,
  front,
}: {
  product: Product;
  shape: CardShape;
  /** In the carousel, toppings burst out when the card comes to the front. */
  front?: boolean;
}) {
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

  // The card leans towards the cursor and its layers slide apart.
  const lean = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
    event.currentTarget.style.setProperty("--my", (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
  };
  const settle = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty("--mx");
    event.currentTarget.style.removeProperty("--my");
  };

  return (
    <article
      ref={root}
      data-fly-scope
      data-flavour={flavour?.id}
      data-tone={look?.tone}
      data-on={(front ?? true) && seen ? "" : undefined}
      className={`pack pack-${shape}`}
      onPointerMove={lean}
      onPointerLeave={settle}
    >
      <div className="pack-scene" aria-hidden="true" />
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
        ) : look && !product.photo ? (
          <span className="pack-word" data-long={look.word.length > 6 ? "" : undefined} aria-hidden="true">
            {look.word}
          </span>
        ) : null}
        <Image
          data-fly
          src={product.photo ?? flavour?.pouch ?? look?.src ?? product.image.src}
          alt={product.image.alt}
          width={look?.width ?? 590}
          height={look?.height ?? 902}
          sizes="(max-width: 640px) 70vw, 420px"
          className={product.photo ? "pack-image rounded-2xl" : flavour ? "pack-image" : "pack-image pack-dish"}
        />
        {flavour && !product.photo ? (
          <span className="pack-pile">
            <Image src="/images/cutout/pile.webp" alt="" width={920} height={568} sizes="420px" />
          </span>
        ) : null}
      </Link>

      <div className="pack-body">
        <div className="flex items-start justify-between gap-x-3">
          <h3 className="pack-name">
            <Link href={href} prefetch className="-my-1.5 inline-block py-1.5 underline-offset-4 hover:underline">
              <WholeWords>{product.name}</WholeWords>
            </Link>
          </h3>
          <p className="pack-price tabular-nums">
            <WasPrice
              was={inline ? resolveWas(product, selections) : startingWas(product)}
              now={inline ? resolvePrice(product, selections) : startingPrice(product)}
              className="block"
            />
            {inline && product.optionGroups.length > 0
              ? formatNaira(resolvePrice(product, selections))
              : cardPriceLabel(product, formatNaira)}
          </p>
        </div>
        <p className="mt-2 text-pretty">{product.summary}</p>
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
            <OrderButton product={product} selections={selections} showPrice={false} className="pack-order" />
          ) : (
            <Link href={href} className="order-button order-add pack-order justify-center">
              Choose weight
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
