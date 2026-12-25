import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { brand } from "@/lib/brand";

export function Contact() {
  return (
    <section id="contact" className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl text-ink sm:text-4xl">
            Visit, hours, and delivery
          </h2>
          <p className="measure mt-4 text-muted">{brand.coverage}</p>

          <dl className="mt-8 space-y-5">
            <div className="flex gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <div>
                <dt className="font-medium text-ink">Online orders</dt>
                <dd className="text-muted">{brand.hours.online}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <div>
                <dt className="font-medium text-ink">Store pickup</dt>
                <dd className="text-muted">{brand.hours.pickup}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <div>
                <dt className="font-medium text-ink">Delivery dispatch</dt>
                <dd className="text-muted">{brand.hours.delivery}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
              <div>
                <dt className="font-medium text-ink">Store address</dt>
                <dd className="text-muted">{brand.address}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div>
          <h3 className="text-2xl text-ink">Talk to the store</h3>
          <ul className="mt-6 space-y-2">
            <li>
              <a
                href={brand.whatsappUrl}
                className="flex min-h-12 items-center gap-3 border-b border-line py-3 text-ink"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>
                  WhatsApp {brand.whatsappDisplay}
                  <span className="block text-sm text-muted">
                    {brand.whatsappLocal}
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={brand.callUrl}
                className="flex min-h-12 items-center gap-3 border-b border-line py-3 text-ink"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                <span>
                  Call {brand.callDisplay}
                  <span className="block text-sm text-muted">{brand.callLocal}</span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${brand.email}`}
                className="flex min-h-12 items-center gap-3 border-b border-line py-3 text-ink"
              >
                <Mail className="h-5 w-5" aria-hidden="true" />
                <span>{brand.email}</span>
              </a>
            </li>
            <li>
              <a
                href={brand.instagramUrl}
                className="flex min-h-12 items-center gap-3 border-b border-line py-3 text-ink"
                rel="noreferrer"
                target="_blank"
              >
                Instagram {brand.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={brand.tiktokUrl}
                className="flex min-h-12 items-center gap-3 border-b border-line py-3 text-ink"
                rel="noreferrer"
                target="_blank"
              >
                TikTok {brand.tiktokHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
