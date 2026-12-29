"use client";

import Image from "next/image";
import Link from "next/link";
import { startingPrice, type FilterId } from "@/lib/catalog";
import { flavours } from "@/lib/flavours";
import { formatNaira } from "@/lib/format";
import { productHref } from "@/lib/product-pages";
import { useCatalogue } from "@/components/catalogue-context";
import { useStorefront } from "@/components/storefront-context";
import { Tear } from "@/components/tear";

const more: { label: string; filter: FilterId; src: string; width: number; height: number }[] = [
  { label: "Tens and dozens", filter: "bundles", src: "/images/cutout/plain-six.webp", width: 559, height: 701 },
  { label: "Ram and mutton", filter: "ram", src: "/images/cutout/ram.webp", width: 793, height: 724 },
  { label: "Meat floss", filter: "floss", src: "/images/cutout/beef-floss.webp", width: 604, height: 798 },
  { label: "Kuli kuli and spice", filter: "pantry", src: "/images/cutout/kuli-kuli.webp", width: 515, height: 404 },
];

/** The shop at a glance, dropped down from the header. */
export function ShopMenu({ onClose }: { onClose: () => void }) {
  const { browseCollection } = useStorefront();
  const { getProduct } = useCatalogue();

  return (
    <div id="shop-menu" className="shop-menu">
      <div className="mx-auto grid max-w-7xl grid-cols-[1.35fr_1fr] gap-8 px-6 pt-4 pb-6">
        <div className="grid grid-cols-3 gap-3">
          {flavours.map((flavour) => (
            <Link
              key={flavour.id}
              href={productHref(flavour.productId)}
              data-flavour={flavour.id}
              className="shop-menu-tile"
              onClick={onClose}
            >
              <span>
                <span className="block font-display text-3xl">{flavour.label}</span>
                <span className="tabular-nums text-lg font-extrabold">
                  From {formatNaira(startingPrice(getProduct(flavour.productId)!))}
                </span>
              </span>
              <Image src={flavour.pouch} alt="" width={150} height={230} sizes="150px" />
            </Link>
          ))}
        </div>
        <ul className="grid content-center gap-1">
          {more.map((item) => (
            <li key={item.filter}>
              <button
                type="button"
                className="flex min-h-16 w-full items-center gap-4 rounded-xl px-3 text-left font-display text-2xl hover:bg-surface"
                onClick={() => {
                  browseCollection(item.filter);
                  onClose();
                }}
              >
                <Image
                  src={item.src}
                  alt=""
                  width={item.width}
                  height={item.height}
                  sizes="64px"
                  className="h-14 w-16 object-contain"
                />
                {item.label}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              className="mt-1 min-h-12 w-full rounded-xl bg-ink px-4 text-lg font-extrabold text-white hover:bg-accent"
              onClick={() => {
                browseCollection("all");
                onClose();
              }}
            >
              See the whole shop
            </button>
          </li>
        </ul>
      </div>
      <div className="absolute inset-x-0 top-full">
        <Tear side="top" seed={29} fibre={false} className="text-bg" />
      </div>
    </div>
  );
}
