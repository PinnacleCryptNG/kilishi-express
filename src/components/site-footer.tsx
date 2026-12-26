import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import {
  EmailIcon,
  InstagramIcon,
  PhoneIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/BrandIcons";

const contacts = [
  { href: brand.whatsappUrl, value: brand.whatsappLocal, icon: WhatsAppIcon, external: true },
  { href: brand.callUrl, value: brand.callLocal, icon: PhoneIcon, external: false },
  { href: `mailto:${brand.email}`, value: brand.email, icon: EmailIcon, external: false },
  { href: brand.instagramUrl, value: brand.instagramHandle, icon: InstagramIcon, external: true },
  { href: brand.tiktokUrl, value: brand.tiktokHandle, icon: TikTokIcon, external: true },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="bg-surface-dark text-on-dark">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <BrandLogo variant="dark" />
          <p className="mt-4 text-on-dark-muted">Kilishi from Kaduna.</p>
          <ul className="mt-5 space-y-1">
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
          <h2 className="font-sans text-sm font-semibold text-on-dark">Store</h2>
          <ul className="mt-4 space-y-3 text-sm text-on-dark-muted">
            <li className="flex min-h-11 items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{brand.shortAddress}</span>
            </li>
            <li className="flex min-h-11 items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                Online 24/7
                <br />
                Pickup: Mon–Sun, 10am–7pm
                <br />
                Delivery: Mon–Sat, 10am–7pm
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold text-on-dark">Contact</h2>
          <ul className="mt-4 space-y-1">
            {contacts.map((item) => (
              <li key={item.value}>
                <a
                  href={item.href}
                  aria-label={item.value}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="flex min-h-11 items-center gap-3 text-on-dark-muted hover:text-on-dark"
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span>{item.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
