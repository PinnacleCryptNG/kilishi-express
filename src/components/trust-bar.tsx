import { Clock, Globe, Leaf, Store } from "lucide-react";
import { Reveal } from "@/components/reveal";

const items = [
  {
    icon: Leaf,
    title: "100% Natural & Halal",
    text: "Certified beef, mutton, and traditional Kaduna spices.",
  },
  {
    icon: Clock,
    title: "Open 24/7 Online",
    text: "Build your cart anytime and confirm directly on WhatsApp.",
  },
  {
    icon: Store,
    title: "Pickup & Delivery",
    text: "Store pickup Mon–Sun (10am–7pm); delivery Mon–Sat (10am–7pm).",
  },
  {
    icon: Globe,
    title: "Worldwide Delivery",
    text: "Regular pouches and bulk wholesale shipped from Kaduna.",
  },
];

export function TrustBar() {
  return (
    <section className="bg-surface py-10" aria-label="Store promises">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map((item, index) => (
          <Reveal key={item.title} delay={index * 0.05}>
            <article className="h-full rounded-2xl border border-line bg-surface-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-base font-semibold text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-sm text-muted">{item.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
