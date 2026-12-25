"use client";

import Image from "next/image";
import { brand } from "@/lib/brand";
import { useStorefront } from "@/components/storefront-context";

export function WholesaleBanner() {
  const { browseCollection } = useStorefront();

  return (
    <section id="wholesale" className="scroll-mt-24 border-y border-line bg-surface">
      <div className="grid lg:grid-cols-2">
        <div className="grid grid-cols-2">
          <Image
            src="/images/honey-box-and-kilishi-closeup.jpg"
            alt="Glossy kilishi stack next to 1kg Honey Beef Jerky boxes"
            width={810}
            height={1080}
            className="h-full w-full object-cover"
            sizes="(max-width: 1024px) 50vw, 25vw"
          />
          <Image
            src="/images/wholesale-unbranded-spicy-6pack.jpg"
            alt="Wholesale pack of unbranded spicy kilishi pouches"
            width={810}
            height={1080}
            className="h-full w-full object-cover"
            sizes="(max-width: 1024px) 50vw, 25vw"
          />
        </div>
        <div className="flex flex-col justify-center px-4 py-12 sm:px-8">
          <h2 className="text-3xl text-ink sm:text-4xl">
            Wholesale and reseller packs
          </h2>
          <p className="measure mt-4 text-muted">
            Order spicy wholesale from ₦21,000 for 1kg, or tiger-nut and honey
            wholesale from ₦24,000 for 1kg. The 10-in-1 spicy bundle is ₦16,000.
            Other flavour 10-in-1 packs are ₦18,000. A dozen unbranded 100g
            packs is ₦27,500.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => browseCollection("wholesale")}
              className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-white hover:bg-accent-hover"
            >
              Shop wholesale
            </button>
            <a
              href={`${brand.whatsappUrl}?text=${encodeURIComponent(
                "Hello Kilishi Express, I want to order wholesale packs.",
              )}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center border border-line px-6 text-ink"
            >
              Message wholesale desk
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
