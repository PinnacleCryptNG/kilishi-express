import Image from "next/image";
import { brand } from "@/lib/brand";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SocialLinks } from "@/components/social-links";
import { PhoneIcon, WhatsAppIcon } from "@/components/BrandIcons";

export function Story() {
  return (
    <section id="story" className="bg-bg py-20">
      <ScrollReveal className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16">
        <div data-reveal className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface">
          <Image
            src="/images/studio/founder-portrait.jpg"
            alt="Muhammad Kabir Adam, CEO of Kilishi Express"
            width={1200}
            height={1500}
            className="h-full w-full object-cover"
            sizes="(max-width: 1024px) 100vw, 28rem"
          />
        </div>
        <div data-reveal>
          <p className="text-xs font-semibold tracking-wider text-accent uppercase">
            Our Story
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-ink md:text-4xl">
            Made in Kaduna by Muhammad Kabir Adam.
          </h2>
          <p className="mt-5 max-w-md text-muted">
            {brand.legalName} packs Fresh and Delightful kilishi in Kaduna.
            Every labelled pack is 100% natural and Halal-certified.
          </p>
          <dl className="mt-8 space-y-3 text-sm text-ink">
            <div>
              <dt className="text-muted">Store</dt>
              <dd>{brand.shortAddress}</dd>
            </div>
            <div>
              <dt className="text-muted">Online</dt>
              <dd>Open 24/7</dd>
            </div>
            <div>
              <dt className="text-muted">Pickup</dt>
              <dd>Mon–Sun, 10am–7pm</dd>
            </div>
            <div>
              <dt className="text-muted">Delivery</dt>
              <dd>Mon–Sat, 10am–7pm</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={brand.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 font-semibold text-white hover:bg-accent-hover"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Order on WhatsApp
            </a>
            <a
              href={brand.callUrl}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong px-6 font-semibold text-ink hover:border-accent"
            >
              <PhoneIcon className="h-5 w-5" />
              Call {brand.callLocal}
            </a>
          </div>
          <div className="mt-5">
            <SocialLinks />
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
