import Image from "next/image";
import { brand } from "@/lib/brand";
import { ScrollReveal } from "@/components/scroll-reveal";

export function Story() {
  return (
    <section id="story" className="bg-bg py-16 lg:py-20">
      <ScrollReveal className="mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-surface">
          <Image
            src="/images/studio/founder-portrait.jpg"
            alt="Muhammad Kabir Adam, Founder and CEO of Kilishi Express"
            width={864}
            height={1152}
            className="h-full w-full object-cover object-top"
            sizes="(max-width: 1024px) 100vw, 28rem"
          />
        </div>
        <div data-reveal>
          <h2 className="font-display text-3xl font-bold text-ink md:text-4xl">
            Muhammad Kabir Adam
          </h2>
          <p className="mt-2 text-base font-medium text-muted">
            Founder & CEO, Kilishi Express
          </p>
          <p className="mt-6 max-w-md text-muted">
            Kilishi Express packs kilishi in Kaduna the way the city has always
            made it: thin beef, a dry spice coat, and a careful roast. Every
            labelled pack is Halal-certified.
          </p>
          <p className="mt-4 max-w-md text-muted">
            Customers collect from the Jos Road shop, or we send pouches and
            wholesale boxes across Nigeria and abroad. The same kitchen serves
            both.
          </p>
          <p className="mt-6 text-sm text-ink">{brand.shortAddress}</p>
        </div>
      </ScrollReveal>
    </section>
  );
}
