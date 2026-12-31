"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { BackIcon, BikeIcon, ShopIcon } from "@/components/icons";
import { useCatalogue } from "@/components/catalogue-context";
import { OptionPills } from "@/components/option-pills";
import { OrderButton } from "@/components/order-button";
import { WasPrice } from "@/components/price";
import { ShareButton } from "@/components/share-button";
import { WholeWords } from "@/components/whole-words";
import { Tear } from "@/components/tear";
import { defaultSelections, resolvePrice, resolveWas } from "@/lib/catalog";
import { flavourFor } from "@/lib/flavours";
import { formatNaira } from "@/lib/format";
import { looks } from "@/lib/looks";
import type { ProductPage } from "@/lib/product-pages";

/** The pack on its own label colour, standing in what's inside it. */
export function ProductStage({ page }: { page: ProductPage }) {
  const { getProduct } = useCatalogue();
  const product = getProduct(page.productId)!;
  const flavour = flavourFor(product.id);
  const look = looks[product.id];
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const choose = (group: string, choice: string) =>
    setSelections((current) => ({ ...current, [group]: choice }));

  const sizes = product.optionGroups.find((group) => group.choices.some((choice) => choice.price != null));
  const rest = product.optionGroups.filter((group) => group !== sizes);

  // The header and menu take the flavour's colour while this page is showing.
  useEffect(() => {
    if (!flavour) return;
    const root = document.documentElement;
    root.dataset.flavour = flavour.id;
    return () => {
      root.dataset.flavour = "spicy";
    };
  }, [flavour]);

  return (
    <section
      data-flavour={flavour?.id}
      data-tone={look?.tone}
      data-fly-scope
      className="stage item-stage"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--mx", (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
      }}
      style={{ "--word-n": page.wordSize, "--word-size": `${page.wordSize}vw` } as CSSProperties}
    >
      <div className="sheet" aria-hidden="true">
        <span className="sheet-word">{page.word}</span>
      </div>

      <div className="stage-shelf">
        <div className="stage-rise" data-fly>
          {product.photo ? (
            <Image
              src={product.photo}
              alt={product.image.alt}
              width={800}
              height={800}
              preload
              sizes="(max-width: 1023px) 80vw, 460px"
              className="item-photo"
            />
          ) : (
            <Image
              src={flavour?.pouch ?? look!.src}
              alt={product.image.alt}
              width={look?.width ?? 590}
              height={look?.height ?? 902}
              preload
              sizes="(max-width: 1023px) 80vw, 460px"
              className={flavour ? "item-pack" : "item-dish"}
            />
          )}
        </div>
        {flavour && !product.photo ? (
          <>
            <div className="item-heap" aria-hidden="true">
              {[0, 1].map((slot) => (
                <Image
                  key={slot}
                  src="/images/cutout/pile.webp"
                  alt=""
                  width={920}
                  height={568}
                  loading="eager"
                  sizes="340px"
                />
              ))}
            </div>
            <div data-on="" className="toppings" aria-hidden="true">
              {[0, 1].map((slot) => (
                <Image
                  key={slot}
                  src={flavour.topping.src}
                  alt=""
                  width={flavour.topping.width}
                  height={flavour.topping.height}
                  loading="eager"
                  sizes="220px"
                  className="topping"
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="stage-grid">
        {/* On a phone the order card sits straight under the name, with the words after it. */}
        <div className="max-lg:contents lg:relative lg:z-3 lg:pt-2">
          <div className="relative z-3 max-lg:order-1">
          <Link href="/#shop" className="-ml-1 inline-flex min-h-11 items-center gap-2 text-lg font-extrabold hover:underline hover:underline-offset-4">
            <BackIcon className="h-5 w-5" />
            All products
          </Link>
          <h1 className="mt-1 text-5xl sm:text-6xl"><WholeWords>{page.heading}</WholeWords></h1>
          </div>
          <p className="relative z-3 max-w-sm text-xl max-lg:order-3 lg:mt-4 lg:max-w-72">{page.intro}</p>
        </div>

        <div className="relative z-3 rounded-2xl bg-bg p-4 text-ink max-lg:order-2 sm:p-5">
          {sizes ? (
            <div role="group" aria-label={sizes.label} className={`grid gap-1.5 ${sizes.choices.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
              {sizes.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={selections[sizes.id] === choice.id}
                  onClick={() => choose(sizes.id, choice.id)}
                  className="size-tile"
                >
                  <span className="font-display text-[1.75rem] leading-none">{choice.label}</span>
                  <span className="grid justify-items-center font-extrabold tabular-nums">
                    <WasPrice was={choice.was} now={choice.price!} />
                    {formatNaira(choice.price!)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="flex items-baseline justify-between gap-4 px-1">
              <span className="font-display text-3xl">{page.unit ?? "1kg"}</span>
              <span className="text-2xl font-extrabold tabular-nums">
                <WasPrice was={resolveWas(product, selections)} now={resolvePrice(product, selections)} className="mr-2" />
                {formatNaira(resolvePrice(product, selections))}
              </span>
            </p>
          )}
          {rest.length ? (
            <div className="mt-3">
              <OptionPills groups={rest} selections={selections} onChange={choose} />
            </div>
          ) : null}
          <div className="mt-3">
            <OrderButton
              product={product}
              selections={selections}
              className="bg-sheet text-on-sheet"
            />
          </div>
          <ul className="mt-4 grid gap-2 text-lg leading-snug">
            <li className="flex gap-3">
              <ShopIcon className="mt-0.5 h-5 w-5 shrink-0" />
              Pick up in Kaduna, any day from 10am to 7pm
            </li>
            <li className="flex gap-3">
              <BikeIcon className="mt-0.5 h-5 w-5 shrink-0" />
              Sent across Nigeria and worldwide
            </li>
          </ul>
          <ShareButton title={`${page.heading} from Kilishi Express`} />
        </div>
      </div>

      <Tear side="bottom" seed={23} fibre={false} className="text-bg" />
    </section>
  );
}
