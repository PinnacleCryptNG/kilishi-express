"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type TouchEvent } from "react";
import { defaultSelections } from "@/lib/catalog";
import { flavours, type FlavourId } from "@/lib/flavours";
import { useCatalogue } from "@/components/catalogue-context";
import { Opening } from "@/components/opening";
import { OptionPills } from "@/components/option-pills";
import { OrderButton } from "@/components/order-button";
import { SideTear, Tear } from "@/components/tear";
import { TrustBar } from "@/components/trust-bar";

type Sweep = { from: FlavourId; direction: 1 | -1; run: number };

export function Hero() {
  const [flavourId, setFlavourId] = useState<FlavourId>("spicy");
  const [sweep, setSweep] = useState<Sweep | null>(null);
  const [size, setSize] = useState("250g");
  const [heat, setHeat] = useState("hot");
  const tiltRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const activeIndex = flavours.findIndex((flavour) => flavour.id === flavourId);
  const { getProduct } = useCatalogue();
  const active = flavours[activeIndex];
  const product = getProduct(active.productId)!;
  const selections = {
    ...defaultSelections(product),
    size,
    ...(flavourId === "spicy" ? { heat } : {}),
  };

  const choose = (index: number) => {
    const next = flavours[index];
    if (!next || next.id === flavourId) return;
    setSweep((current) => ({
      from: flavourId,
      direction: index > activeIndex ? 1 : -1,
      run: (current?.run ?? 0) + 1,
    }));
    setFlavourId(next.id);
  };

  // The header and menu take the same colour.
  useEffect(() => {
    document.documentElement.dataset.flavour = flavourId;
  }, [flavourId]);

  const tilt = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !tiltRef.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    event.currentTarget.style.setProperty("--mx", (x * 2).toFixed(3));
    tiltRef.current.style.setProperty("--tilt", `${(x * 14).toFixed(2)}deg`);
  };

  const swipe = (event: TouchEvent<HTMLElement>) => {
    if (touchX.current === null) return;
    const moved = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(moved) > 48) choose(activeIndex + (moved < 0 ? 1 : -1));
  };

  return (
    <>
      <Opening />
      <section
        data-flavour={flavourId}
        data-fly-scope
        aria-label="Choose your flavour"
        className="stage"
        onPointerMove={tilt}
      >
        {sweep ? <Sheet id={sweep.from} /> : null}
        <Sheet
          key={`${flavourId}-${sweep?.run ?? 0}`}
          id={flavourId}
          direction={sweep?.direction}
          onSettled={() => setSweep(null)}
        />

        <div
          className="stage-shelf"
          aria-hidden="true"
          onTouchStart={(event) => {
            touchX.current = event.touches[0].clientX;
          }}
          onTouchEnd={swipe}
        >
          <div ref={tiltRef} className="stage-rise">
            {flavours.map((flavour, index) => (
              <div
                key={flavour.id}
                className="stage-pouch"
                data-fly={index === activeIndex ? "" : undefined}
                style={{ "--offset": index - activeIndex } as CSSProperties}
              >
                <Image
                  src={flavour.pouch}
                  alt=""
                  fill
                  preload={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  sizes="(max-width: 1023px) 62vw, 400px"
                  className="object-contain object-bottom"
                />
              </div>
            ))}
          </div>
          {flavours.map((flavour) => (
            <div
              key={flavour.id}
              data-on={flavour.id === flavourId ? "" : undefined}
              className={`toppings toppings-${flavour.id}`}
            >
              {[0, 1, 2].map((slot) => (
                <Image
                  key={slot}
                  src={flavour.topping.src}
                  alt=""
                  width={flavour.topping.width}
                  height={flavour.topping.height}
                  sizes="260px"
                  className="topping"
                />
              ))}
            </div>
          ))}
        </div>

        <div className="stage-grid">
          <div className="relative z-1 order-2 pb-4 lg:order-1 lg:pb-0">
            <h1 className="text-[2.6rem] sm:text-5xl lg:text-5xl">
              Kilishi worth hiding
            </h1>
            <p className="mt-4 max-w-sm text-xl">
              Thin beef, dried, spiced and roasted. Pick a flavour, send your
              order on WhatsApp and we’ll get it to you, wherever you are.
            </p>
          </div>

          <div className="relative z-3 order-1 rounded-2xl bg-bg p-4 text-ink sm:p-5 lg:order-2">
            <div role="group" aria-label="Flavour" className="grid grid-cols-3 gap-1.5">
              {flavours.map((flavour, index) => {
                const selected = flavour.id === flavourId;
                return (
                  <button
                    key={flavour.id}
                    type="button"
                    aria-pressed={selected}
                    data-flavour={flavour.id}
                    onClick={() => choose(index)}
                    className={`flex flex-col items-center gap-1 rounded-xl px-1 pt-2 pb-2.5 font-bold ${
                      selected ? "bg-sheet text-on-sheet" : "bg-surface text-ink hover:bg-line"
                    }`}
                  >
                    <Image
                      src={flavour.pouch}
                      alt=""
                      width={60}
                      height={92}
                      sizes="60px"
                      className="h-14 w-auto lg:h-16"
                    />
                    {flavour.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <OptionPills
                groups={product.optionGroups}
                selections={selections}
                onChange={(group, choice) =>
                  group === "heat" ? setHeat(choice) : setSize(choice)
                }
              />
              {flavourId === "spicy" ? null : (
                <p className="mt-1.5 flex min-h-11 items-center text-muted">
                  {active.note}
                </p>
              )}
            </div>

            <div className="mt-3">
              <OrderButton
                product={product}
                selections={selections}
                className="bg-sheet text-on-sheet"
              />
            </div>
          </div>
        </div>

        <Tear side="bottom" seed={23} fibre={false} className="text-roast" />
      </section>
      <TrustBar />
    </>
  );
}

/** One sheet of label colour with the flavour set huge across it. */
function Sheet({
  id,
  direction,
  onSettled,
}: {
  id: FlavourId;
  direction?: 1 | -1;
  onSettled?: () => void;
}) {
  const flavour = flavours.find((entry) => entry.id === id)!;
  return (
    <div
      data-flavour={id}
      data-sweep={direction ? (direction > 0 ? "next" : "back") : undefined}
      aria-hidden="true"
      className="sheet"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onSettled?.();
      }}
    >
      {direction ? <SideTear side={direction > 0 ? "left" : "right"} /> : null}
      <span className="sheet-word">{flavour.label}</span>
    </div>
  );
}
