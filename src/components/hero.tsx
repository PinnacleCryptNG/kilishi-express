import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";

export function Hero() {
  return (
    <section
      id="top"
      className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-16 lg:py-16"
    >
      <div className="max-w-xl">
        <p className="font-display text-2xl text-ink sm:text-3xl">{brand.motto}</p>
        <h1 className="mt-4 text-4xl leading-[1.1] text-ink sm:text-5xl lg:text-6xl">
          Kilishi packed in Kaduna, ready for pickup or delivery.
        </h1>
        <p className="measure mt-5 text-muted">
          {brand.legalName} makes 100% natural, Halal certified kilishi at the
          Jos Road store. Online orders stay open 24/7. We deliver nationwide
          across Nigeria and worldwide.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#shop"
            className="inline-flex min-h-12 items-center justify-center bg-accent px-6 text-white hover:bg-accent-hover"
          >
            Shop packs
          </Link>
          <Link
            href="/#wholesale"
            className="inline-flex min-h-12 items-center justify-center border border-line bg-surface px-6 text-ink"
          >
            See wholesale
          </Link>
        </div>
        <dl className="mt-10 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Online orders</dt>
            <dd className="mt-1">Open 24/7</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Store pickup</dt>
            <dd className="mt-1">Mon to Sun, 10am to 7pm</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Delivery dispatch</dt>
            <dd className="mt-1">Mon to Sat, 10am to 7pm</dd>
          </div>
        </dl>
      </div>

      <figure className="relative">
        <Image
          src="/images/hero-kilishi-strip.jpg"
          alt="A full strip of spiced Kilishi Express kilishi held in hand"
          width={810}
          height={1080}
          className="h-auto w-full"
          sizes="(max-width: 1024px) 100vw, 46vw"
          preload
          fetchPriority="high"
        />
        <figcaption className="mt-3 text-sm text-muted">
          Spiced kilishi from the Kaduna kitchen, packed for the road and the
          table.
        </figcaption>
      </figure>
    </section>
  );
}
