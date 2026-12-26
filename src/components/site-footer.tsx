import Link from "next/link";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { SocialLinks } from "@/components/social-links";

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-surface-dark text-on-dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo variant="dark" />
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
          <p className="mt-3 text-sm text-on-dark-muted">
            WhatsApp {brand.whatsappLocal}
            <br />
            Call {brand.callLocal}
            <br />
            {brand.email}
            <br />
            {brand.instagramHandle}
          </p>
          <div className="mt-4">
            <SocialLinks tone="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
