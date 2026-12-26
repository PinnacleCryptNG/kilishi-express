import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { PickupStatus } from "@/components/pickup-status";
import { Tear } from "@/components/tear";
import {
  EmailIcon,
  InstagramIcon,
  PhoneIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/icons";

const contacts = [
  { href: brand.callUrl, label: "Call", value: brand.callLocal, icon: PhoneIcon, external: false },
  { href: `mailto:${brand.email}`, label: "Email", value: brand.email, icon: EmailIcon, external: false },
  { href: brand.instagramUrl, label: "Instagram", value: brand.instagramHandle, icon: InstagramIcon, external: true },
  { href: brand.tiktokUrl, label: "TikTok", value: brand.tiktokHandle, icon: TikTokIcon, external: true },
];

const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brand.address)}`;

export function SiteFooter() {
  return (
    <footer id="contact" className="relative bg-accent text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:pt-24 lg:pb-28">
        <div className="torn-photo">
          <Image
            src="/images/shop-influencer.jpg"
            alt="A woman in a Kilishi Express cap and T-shirt holding two pouches beside the shop shelves"
            width={810}
            height={1080}
            sizes="(max-width: 1023px) 92vw, 540px"
            className="h-full w-full object-cover object-[50%_70%]"
          />
        </div>

        <div>
          <h2 className="text-5xl text-field sm:text-6xl lg:text-7xl">
            <PickupStatus />
          </h2>
          <address className="mt-6 max-w-md text-2xl font-extrabold not-italic">
            {brand.shortAddress}
          </address>
          <p className="mt-3 text-xl">
            Pickup every day, 10am to 7pm
            <br />
            Delivery Monday to Saturday, 10am to 7pm
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={brand.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-14 items-center gap-2.5 rounded-xl bg-field px-6 text-xl font-extrabold text-ink hover:bg-white"
            >
              <WhatsAppIcon className="h-6 w-6" />
              WhatsApp {brand.whatsappLocal}
            </a>
            <a
              href={mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-14 items-center rounded-xl bg-ink px-6 text-xl font-extrabold text-white hover:bg-white hover:text-ink"
            >
              Get directions
            </a>
          </div>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {contacts.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="flex min-h-12 items-center gap-3 text-lg hover:underline hover:underline-offset-4"
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span className="sr-only">{item.label}: </span>
                  <span className="min-w-0 font-bold break-words">{item.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative bg-bg text-ink">
        <Tear side="top" seed={41} fibre={false} className="-scale-y-100 text-bg !-top-7 sm:!-top-11" />
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <BrandLogo />
            <p>Founded and run by Muhammad Kabir Adam</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 font-display text-xl">
            <Link href="/#shop" className="inline-flex min-h-11 items-center hover:text-accent">Shop</Link>
            <Link href="/#wholesale" className="inline-flex min-h-11 items-center hover:text-accent">Wholesale</Link>
            <Link href="/#story" className="inline-flex min-h-11 items-center hover:text-accent">Our kilishi</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
