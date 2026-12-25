"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  categories,
  defaultSelections,
  describeSelections,
  lineId,
  products,
  resolvePrice,
  type CategoryId,
  type Product,
} from "@/lib/catalog";
import { formatNaira } from "@/lib/format";
import { useCart } from "@/components/cart-context";

function categoryFromHash(hash: string): CategoryId | null {
  if (hash === "#wholesale") return "wholesale";
  if (hash === "#bundles") return "bundles";
  if (hash === "#shop") return "regular";
  return null;
}

export function ShopCatalog() {
  const [category, setCategory] = useState<CategoryId>("regular");

  useEffect(() => {
    const applyHash = () => {
      const next = categoryFromHash(window.location.hash);
      if (next) setCategory(next);
    };
    window.addEventListener("hashchange", applyHash);
    const frame = window.requestAnimationFrame(applyHash);
    return () => {
      window.removeEventListener("hashchange", applyHash);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const visible = useMemo(
    () => products.filter((product) => product.category === category),
    [category],
  );

  return (
    <>
      <section id="wholesale" className="border-y border-line bg-surface-alt">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center">
          <div>
            <h2 className="text-3xl text-ink sm:text-4xl">
              Wholesale from 1kg to 5kg
            </h2>
            <p className="measure mt-4 text-muted">
              Spicy wholesale starts at ₦21,000 for 1kg. Tiger-nut and honey
              wholesale start at ₦24,000 for 1kg. Resellers can also take the
              10-in-1 bundles or a dozen unbranded 100g packs.
            </p>
            <Link
              href="/#shop"
              className="mt-6 inline-flex min-h-12 items-center justify-center bg-accent px-6 text-white hover:bg-accent-hover"
              onClick={() => setCategory("wholesale")}
            >
              Browse wholesale packs
            </Link>
          </div>
          <figure>
            <Image
              src="/images/honey-box-and-kilishi-closeup.jpg"
              alt="Glossy kilishi stack next to 1kg Honey Beef Jerky boxes"
              width={810}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 42vw"
            />
          </figure>
        </div>
      </section>

      <section id="shop" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl text-ink sm:text-4xl">Shop Kilishi Express</h2>
        <p className="measure mt-3 text-muted">
          Pick a category, choose the pack, and add it to the cart. Prices are
          in Nigerian Naira.
        </p>

        <div
          className="mt-8 flex gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Product categories"
        >
          {categories.map((item) => {
            const selected = item.id === category;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`min-h-11 shrink-0 border-b-2 px-3 text-[15px] ${
                  selected
                    ? "border-accent text-ink"
                    : "border-transparent text-muted"
                }`}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 divide-y divide-line border-y border-line">
          {visible.map((product, index) => (
            <ProductRow
              key={product.id}
              product={product}
              featured={index === 0}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function ProductRow({
  product,
  featured,
}: {
  product: Product;
  featured: boolean;
}) {
  const { addItem, openDrawer } = useCart();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [added, setAdded] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const price = resolvePrice(product, selections);
  const variantLabel = describeSelections(product, selections);

  const onAdd = () => {
    addItem({
      lineId: lineId(product.id, selections),
      productId: product.id,
      name: product.name,
      imageSrc: product.image?.src,
      imageAlt: product.image?.alt,
      variantLabel,
      unitPrice: price,
      quantityUnit: product.category === "other" ? "kg" : "pack",
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article
      className={`grid gap-6 py-8 ${
        product.image
          ? featured
            ? "lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
            : "md:grid-cols-[180px_minmax(0,1fr)]"
          : ""
      }`}
    >
      {product.image ? (
        <div>
          <Image
            src={product.image.src}
            alt={product.image.alt}
            width={product.image.width}
            height={product.image.height}
            className="h-auto w-full"
            sizes={
              featured
                ? "(max-width: 1024px) 100vw, 40vw"
                : "(max-width: 768px) 100vw, 180px"
            }
          />
        </div>
      ) : null}

      <div>
        <h3 className="text-2xl text-ink sm:text-3xl">{product.name}</h3>
        <p className="measure mt-2 text-muted">{product.summary}</p>
        {product.ingredients ? (
          <p className="measure mt-2 text-sm text-muted">
            Ingredients: {product.ingredients}
          </p>
        ) : null}
        {product.unitNote ? (
          <p className="mt-2 text-sm text-muted">{product.unitNote}</p>
        ) : null}

        {product.labelImage ? (
          <div className="mt-3">
            <button
              type="button"
              className="inline-flex min-h-11 items-center text-ink underline decoration-line underline-offset-4"
              aria-expanded={showLabel}
              onClick={() => setShowLabel((open) => !open)}
            >
              {showLabel ? "Hide official label" : "View official label"}
            </button>
            {showLabel ? (
              <Image
                src={product.labelImage.src}
                alt={product.labelImage.alt}
                width={product.labelImage.width}
                height={product.labelImage.height}
                className="mt-3 h-auto w-full max-w-sm"
              />
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 space-y-4">
          {product.optionGroups.map((group) => (
            <fieldset key={group.id}>
              <legend className="mb-2 text-sm text-muted">{group.label}</legend>
              <div className="flex flex-wrap gap-2">
                {group.choices.map((choice) => {
                  const selected = selections[group.id] === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      aria-pressed={selected}
                      className={`inline-flex min-h-11 min-w-11 items-center justify-center border px-3 ${
                        selected
                          ? "border-accent bg-accent-soft text-ink"
                          : "border-line bg-surface text-ink"
                      }`}
                      onClick={() =>
                        setSelections((current) => ({
                          ...current,
                          [group.id]: choice.id,
                        }))
                      }
                    >
                      {choice.label}
                      {choice.price != null ? (
                        <span className="tabular-nums ml-2 text-sm text-muted">
                          {formatNaira(choice.price)}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="tabular-nums text-2xl text-ink">
            {formatNaira(price)}
            {product.category === "other" ? " / kg" : ""}
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-12 items-center justify-center bg-accent px-5 text-white hover:bg-accent-hover"
          >
            {added ? "Added to cart" : "Add to cart"}
          </button>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex min-h-12 items-center justify-center border border-line px-5 text-ink"
          >
            Review order
          </button>
        </div>
      </div>
    </article>
  );
}
