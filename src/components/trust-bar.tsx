import {
  ExpressClockIcon,
  HalalLeafShieldIcon,
  KadunaStoreIcon,
  WorldwideGlobeIcon,
} from "@/components/BrandIcons";
import { ScrollReveal } from "@/components/scroll-reveal";

const items = [
  {
    icon: HalalLeafShieldIcon,
    title: "Halal-certified",
    text: "Beef, mutton, and Kaduna spices.",
  },
  {
    icon: ExpressClockIcon,
    title: "Open 24/7",
    text: "Order online and confirm on WhatsApp.",
  },
  {
    icon: KadunaStoreIcon,
    title: "Pickup and delivery",
    text: "Pickup daily 10am–7pm. Delivery Mon–Sat.",
  },
  {
    icon: WorldwideGlobeIcon,
    title: "Shipped from Kaduna",
    text: "Pouches and wholesale boxes, local and abroad.",
  },
];

export function TrustBar() {
  return (
    <section className="bg-surface py-10" aria-label="Store promises">
      <ScrollReveal className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.title}
            data-reveal
            className="h-full rounded-2xl border border-line bg-surface-card p-5"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-ink">
              <item.icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-base font-semibold text-ink">
              {item.title}
            </h2>
            <p className="mt-2 text-sm text-muted">{item.text}</p>
          </article>
        ))}
      </ScrollReveal>
    </section>
  );
}
