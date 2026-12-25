import Image from "next/image";
import { brand } from "@/lib/brand";
import { Reveal } from "@/components/reveal";

export function Story() {
  return (
    <section id="story" className="scroll-mt-24 bg-bg px-4 py-20 sm:px-6 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-surface">
            <Image
              src="/images/studio/founder-portrait.jpg"
              alt="Muhammad Kabir Adam, CEO of Kilishi Express"
              width={1200}
              height={1500}
              className="h-full w-full object-cover"
              sizes="(max-width: 1024px) 100vw, 28rem"
            />
          </div>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="text-4xl text-ink md:text-5xl">
            Made in Kaduna by Muhammad Kabir Adam.
          </h2>
          <p className="mt-5 max-w-md text-[17px] text-muted">
            {brand.legalName} packs Fresh and Delightful kilishi in Kaduna.
            Every labelled pack is 100% natural and Halal-certified.
          </p>
          <dl className="mt-8 space-y-3 text-[15px] text-ink">
            <div>
              <dt className="text-muted">Store</dt>
              <dd>{brand.shortAddress}</dd>
            </div>
            <div>
              <dt className="text-muted">Online orders</dt>
              <dd>Open 24/7</dd>
            </div>
            <div>
              <dt className="text-muted">Store pickup</dt>
              <dd>Monday–Sunday, 10am–7pm</dd>
            </div>
            <div>
              <dt className="text-muted">Delivery</dt>
              <dd>Monday–Saturday, 10am–7pm</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
