import Image from "next/image";
import { brand } from "@/lib/brand";

export function Story() {
  return (
    <section id="story" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6">
      <h2 className="text-3xl text-ink sm:text-4xl">About Kilishi Express</h2>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <figure className="border border-[#E2E8E4] bg-surface">
          <Image
            src="/images/ceo-muhammad-kabir-adam.jpg"
            alt="Muhammad Kabir Adam, CEO of Kilishi Express"
            width={810}
            height={1080}
            className="h-auto w-full"
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
          <figcaption className="p-4 text-sm text-muted">
            {brand.ceo}, CEO of {brand.legalName}
          </figcaption>
        </figure>
        <div>
          <div className="measure space-y-4 text-muted">
            <p>
              {brand.ceo} runs Kilishi Express from No. S4 Jos Road by Ahmadu
              Bello Way in Kaduna. The store packs spicy, tiger-nut, and honey
              kilishi for walk-in customers, pickup, and WhatsApp orders.
            </p>
            <p>
              Retail packs leave in gold pouches. Wholesale buyers can take 1kg
              to 5kg weights, 10-in-1 bundles, or unbranded dozens. Beef floss
              and chicken floss are weighed in the same shop.
            </p>
            <p>
              Every labelled pack carries the Halal mark. The motto on the
              counter is {brand.motto}.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <figure className="border border-[#E2E8E4] bg-surface">
              <Image
                src="/images/influencer-holding-pouches.jpg"
                alt="Brand ambassador holding Kilishi Express pouches in the Kaduna store"
                width={810}
                height={1080}
                className="h-auto w-full"
                sizes="(max-width: 640px) 100vw, 30vw"
              />
            </figure>
            <figure className="border border-[#E2E8E4] bg-surface">
              <Image
                src="/images/influencer-back-qr-store.jpg"
                alt="Brand ambassador at the Kaduna store display"
                width={810}
                height={1080}
                className="h-auto w-full"
                sizes="(max-width: 640px) 100vw, 30vw"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
