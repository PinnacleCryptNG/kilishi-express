import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer id="contact" className="scroll-mt-24 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image
            src="/images/logo-kilishi-express-mark.jpg"
            alt="Kilishi Express"
            width={917}
            height={489}
            className="h-12 w-auto mix-blend-multiply"
          />
          <p className="mt-4 text-muted">
            {brand.legalName}
            <br />
            {brand.motto}
          </p>
        </div>
        <div>
          <h2 className="font-sans text-base font-medium text-ink">Shop</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link href="/#shop" className="inline-flex min-h-11 items-center text-ink">
                Shop all
              </Link>
            </li>
            <li>
              <Link
                href="/#wholesale"
                className="inline-flex min-h-11 items-center text-ink"
              >
                Wholesale
              </Link>
            </li>
            <li>
              <Link href="/#story" className="inline-flex min-h-11 items-center text-ink">
                Our story
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-base font-medium text-ink">Visit us</h2>
          <p className="mt-3 text-muted">{brand.address}</p>
          <p className="mt-3 text-muted">Online orders: {brand.hours.online}</p>
          <p className="text-muted">Pickup: {brand.hours.pickup}</p>
          <p className="text-muted">Delivery: {brand.hours.delivery}</p>
        </div>
        <div>
          <h2 className="font-sans text-base font-medium text-ink">Contact</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <a
                href={brand.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center text-ink"
              >
                WhatsApp {brand.whatsappLocal}
              </a>
            </li>
            <li>
              <a
                href={brand.callUrl}
                className="inline-flex min-h-11 items-center text-ink"
              >
                Call {brand.callLocal}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${brand.email}`}
                className="inline-flex min-h-11 items-center text-ink"
              >
                {brand.email}
              </a>
            </li>
            <li>
              <a
                href={brand.instagramUrl}
                className="inline-flex min-h-11 items-center text-ink"
                target="_blank"
                rel="noreferrer"
              >
                Instagram {brand.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={brand.tiktokUrl}
                className="inline-flex min-h-11 items-center text-ink"
                target="_blank"
                rel="noreferrer"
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
