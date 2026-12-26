import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-surface-dark text-on-dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-3">
        <div>
          <span className="inline-block rounded-xl bg-bg px-3 py-1.5">
            <Image
              src="/images/studio/logo-clean.png"
              alt="Kilishi Express"
              width={883}
              height={456}
              className="h-8 w-auto"
            />
          </span>
          <p className="mt-4 text-on-dark-muted">{brand.motto}</p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-on-dark">Shop</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link href="/#shop" className="inline-flex min-h-11 items-center text-on-dark-muted">
                Shop
              </Link>
            </li>
            <li>
              <Link href="/#wholesale" className="inline-flex min-h-11 items-center text-on-dark-muted">
                Wholesale
              </Link>
            </li>
            <li>
              <Link href="/#story" className="inline-flex min-h-11 items-center text-on-dark-muted">
                Our Story
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold text-on-dark">Contact</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <a
                href={brand.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-on-dark-muted"
              >
                WhatsApp {brand.whatsappLocal}
              </a>
            </li>
            <li>
              <a href={brand.callUrl} className="inline-flex min-h-11 items-center text-on-dark-muted">
                Call {brand.callLocal}
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center text-on-dark-muted">
                {brand.email}
              </a>
            </li>
            <li>
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-on-dark-muted"
              >
                Instagram {brand.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={brand.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-on-dark-muted"
              >
                TikTok {brand.tiktokHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
