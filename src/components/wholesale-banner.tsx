"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { resolvePrice } from "@/lib/catalog";
import { flavours, type FlavourId } from "@/lib/flavours";
import { formatNaira } from "@/lib/format";
import { useCatalogue } from "@/components/catalogue-context";
import { OrderButton } from "@/components/order-button";
import { Tear } from "@/components/tear";

const kiloFlavours: { id: string; label: string; flavour: FlavourId; productId: string; heat?: string }[] = [
  { id: "hot", label: "Spicy, hot", flavour: "spicy", productId: "spicy-wholesale", heat: "hot" },
  { id: "extra", label: "Spicy, extra hot", flavour: "spicy", productId: "spicy-wholesale", heat: "extra-hot" },
  { id: "honey", label: "Honey", flavour: "honey", productId: "honey-wholesale" },
  { id: "tigernut", label: "Tiger nut", flavour: "tigernut", productId: "tigernut-wholesale" },
];

const packSets: {
  id: string;
  count: number;
  label: string;
  flavour: FlavourId | null;
  productId: string;
  selections: Record<string, string>;
}[] = [
  { id: "hot", count: 10, label: "Spicy, hot", flavour: "spicy", productId: "bundle-spicy-10", selections: { heat: "hot" } },
  { id: "extra", count: 10, label: "Spicy, extra hot", flavour: "spicy", productId: "bundle-spicy-10", selections: { heat: "extra-hot" } },
  { id: "honey", count: 10, label: "Honey", flavour: "honey", productId: "bundle-other-10", selections: { flavor: "honey" } },
  { id: "tigernut", count: 10, label: "Tiger nut", flavour: "tigernut", productId: "bundle-other-10", selections: { flavor: "tigernut" } },
  { id: "plain", count: 12, label: "Plain, no label", flavour: null, productId: "unbranded-dozen", selections: {} },
];

type Mode = "kilo" | "pack";

/** One place to buy in bulk: loose weight, or sealed packs to share out or resell. */
export function WholesaleBanner() {
  const [mode, setMode] = useState<Mode>("kilo");
  // The whole section wears the chosen flavour. Plain packs keep the label yellow.
  const [flavour, setFlavour] = useState<FlavourId>("honey");

  return (
    <section id="wholesale" data-flavour={flavour} className="label-field relative overflow-x-clip text-on-sheet">
      <Tear side="top" seed={5} fibre={false} className="text-roast" />
      <div className="mx-auto max-w-7xl px-4 pt-24 pb-28 sm:px-6 lg:pt-32 lg:pb-36">
        <h2 className="text-5xl text-(--word) sm:text-6xl lg:text-7xl">One pack won’t be enough</h2>
        <p className="mt-3 max-w-xl text-xl">
          Wedding, family meeting or a shop to fill? Take it loose by the kilo, or in sealed packs you can share out and resell.
        </p>

        <div role="group" aria-label="How to buy" className="mt-7 flex gap-2">
          {(["kilo", "pack"] as const).map((entry) => (
            <button
              key={entry}
              type="button"
              aria-pressed={mode === entry}
              onClick={() => setMode(entry)}
              className={`min-h-14 flex-1 rounded-xl px-5 font-display text-2xl sm:flex-none sm:px-8 ${
                mode === entry ? "bg-ink text-white" : "bg-white text-ink hover:bg-ink hover:text-white"
              }`}
            >
              {entry === "kilo" ? "By the kilo" : "By the pack"}
            </button>
          ))}
        </div>

        {mode === "kilo" ? (
          <ByTheKilo start={flavour} onFlavour={setFlavour} />
        ) : (
          <ByThePack start={flavour} onFlavour={setFlavour} />
        )}
      </div>
      <Tear side="bottom" seed={31} className="text-brand" />
    </section>
  );
}

type Choosing = { start?: FlavourId; onFlavour?: (flavour: FlavourId) => void };

export function ByTheKilo({ only, start, onFlavour }: { only?: FlavourId } & Choosing) {
  const { getProduct } = useCatalogue();
  const choices = kiloFlavours.filter((entry) => !only || entry.flavour === only);
  const [choiceId, setChoiceId] = useState((choices.find((entry) => entry.flavour === start) ?? choices[0]).id);
  const [kilos, setKilos] = useState(3);

  const choice = kiloFlavours.find((entry) => entry.id === choiceId)!;
  const product = getProduct(choice.productId)!;
  const forWeight = (weight: string) => ({
    weight,
    ...(choice.heat ? { heat: choice.heat } : {}),
  });

  return (
    <div data-fly-scope className="bulk">
      <div className="heap" aria-hidden="true">
        <span key={kilos} className="heap-word">
          {kilos}kg
        </span>
        {[4, 3, 2, 1, 0].map((slot) => (
          <Image
            key={slot}
            src="/images/cutout/pile.webp"
            alt=""
            data-fly={slot === 0 ? "" : undefined}
            data-on={slot < kilos ? "" : undefined}
            width={920}
            height={568}
            sizes="420px"
            className={`heap-pile heap-pile-${slot}`}
          />
        ))}
        {flavours.map((entry) => (
          <Image
            key={entry.id}
            src={entry.topping.src}
            alt=""
            data-on={entry.id === choice.flavour ? "" : undefined}
            width={entry.topping.width}
            height={entry.topping.height}
            sizes="220px"
            className="heap-topping"
          />
        ))}
      </div>

      <div className="relative rounded-3xl bg-white p-4 text-ink sm:p-6">
        <div role="group" aria-label="Flavour" className="grid grid-cols-2 gap-2" hidden={choices.length < 2}>
          {choices.map((entry) => {
            const selected = entry.id === choiceId;
            return (
              <button
                key={entry.id}
                type="button"
                aria-pressed={selected}
                data-flavour={entry.flavour}
                onClick={() => {
                  setChoiceId(entry.id);
                  onFlavour?.(entry.flavour);
                }}
                className={`min-h-13 rounded-xl px-2 text-lg leading-tight font-extrabold ${
                  selected ? "bg-sheet text-on-sheet" : "bg-surface hover:bg-line"
                }`}
              >
                {entry.label}
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Weight" className="mt-4 grid gap-1.5">
          {[1, 2, 3, 4, 5].map((amount) => (
            <button
              key={amount}
              type="button"
              aria-pressed={amount === kilos}
              onClick={() => setKilos(amount)}
              className="bulk-row"
            >
              <span className="font-display text-2xl">{amount}kg</span>
              <span className="tabular-nums font-extrabold">
                {formatNaira(resolvePrice(product, forWeight(`${amount}kg`)))}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4">
          <OrderButton
            product={product}
            selections={forWeight(`${kilos}kg`)}
            className="bg-sheet text-on-sheet"
          />
        </div>
      </div>
    </div>
  );
}

function ByThePack({ start, onFlavour }: Choosing) {
  const { getProduct } = useCatalogue();
  const [setId, setSetId] = useState((packSets.find((entry) => entry.flavour === start) ?? packSets[0]).id);
  const chosen = packSets.find((entry) => entry.id === setId)!;
  const product = getProduct(chosen.productId)!;
  const pouch = flavours.find((entry) => entry.id === chosen.flavour)?.pouch;
  const clearBag = chosen.productId === "bundle-spicy-10";

  return (
    <div data-fly-scope className="bulk">
      <div className="heap" aria-hidden="true">
        <span key={chosen.count} className="heap-word heap-word-packs">
          {chosen.count} packs
        </span>
        {clearBag ? (
          <Image data-fly src="/images/cutout/ten-in-one.webp" alt="" width={900} height={426} sizes="640px" className="clear-bag" />
        ) : pouch ? (
          <div key={pouch} className="ten-shelf">
            {Array.from({ length: 10 }, (_, index) => (
              <span
                key={index}
                data-fly={index === 7 ? "" : undefined}
                className={index < 5 ? "ten-back" : "ten-front"}
                style={{ "--i": index % 5, "--n": index } as CSSProperties}
              >
                <Image src={pouch} alt="" width={180} height={276} sizes="180px" />
              </span>
            ))}
          </div>
        ) : (
          <div className="plain">
            {[0, 1].map((bag) => (
              <Image
                key={bag}
                data-fly={bag === 1 ? "" : undefined}
                src="/images/cutout/plain-six.webp"
                alt=""
                width={559}
                height={701}
                sizes="360px"
              />
            ))}
          </div>
        )}
      </div>

      <div className="relative rounded-3xl bg-white p-4 text-ink sm:p-6">
        <div role="group" aria-label="Packs" className="grid gap-1.5">
          {packSets.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === setId}
              onClick={() => {
                setSetId(entry.id);
                onFlavour?.(entry.flavour ?? "honey");
              }}
              className="bulk-row"
            >
              <span className="text-left leading-tight">
                <span className="block font-display text-2xl">{entry.label}</span>
                <span className="text-lg">
                  {entry.count === 12 ? "12 packs of 100g" : `${entry.count} packs`}
                </span>
              </span>
              <span className="tabular-nums font-extrabold">
                {formatNaira(getProduct(entry.productId)!.basePrice!)}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4">
          <OrderButton
            product={product}
            selections={chosen.selections}
            className={chosen.flavour ? "bg-sheet text-on-sheet" : "bg-ink text-white"}
          />
        </div>
      </div>
    </div>
  );
}
