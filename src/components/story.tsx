import Image from "next/image";
import { brand } from "@/lib/brand";

export function Story() {
  return (
    <section id="story" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <figure>
          <Image
            src="/images/ceo-muhammad-kabir-adam.jpg"
            alt="Muhammad Kabir Adam, CEO of Kilishi Express"
            width={810}
            height={1080}
            className="h-auto w-full"
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
          <figcaption className="mt-3 text-sm text-muted">
            {brand.ceo}, CEO of {brand.legalName}
          </figcaption>
        </figure>

        <div>
          <h2 className="text-3xl text-ink sm:text-4xl">
            A Kaduna store with a working kitchen behind it
          </h2>
          <div className="measure mt-5 space-y-4 text-muted">
            <p>
              Kilishi Express is run by {brand.ceo} from No. S4 Jos Road by
              Ahmadu Bello Way. The shop packs spicy, tiger-nut, and honey
              kilishi for walk-in customers, store pickup, and WhatsApp orders.
            </p>
            <p>
              Retail packs leave in gold pouches. Wholesale buyers can take
              1kg to 5kg weights, 10-in-1 bundles, or unbranded dozens for
              resale. Beef floss and chicken floss are weighed in the same
              store.
            </p>
            <p>
              Every labelled pack carries the Halal mark. The motto on the
              counter is simple: {brand.motto}.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-2">
        <figure>
          <Image
            src="/images/influencer-holding-pouches.jpg"
            alt="Brand ambassador in a Kilishi Express cap and tee holding spicy and honey pouches in the Kaduna store"
            width={810}
            height={1080}
            className="h-auto w-full"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <figcaption className="mt-3 text-sm text-muted">
            Retail pouches on the Kaduna shop floor, ready for pickup.
          </figcaption>
        </figure>
        <figure>
          <Image
            src="/images/influencer-back-qr-store.jpg"
            alt="Brand ambassador at the store display wearing a Kilishi Express shirt with Instagram and TikTok QR code"
            width={810}
            height={1080}
            className="h-auto w-full"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <figcaption className="mt-3 text-sm text-muted">
            The store display and social handles customers use to follow new
            packs.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
