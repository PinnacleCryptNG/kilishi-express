import { Clock, Globe, Leaf, Store } from "lucide-react";

const items = [
  {
    icon: Leaf,
    title: "100% Natural & Halal",
    text: "Halal certified kilishi packed in Kaduna.",
  },
  {
    icon: Clock,
    title: "Open Online 24/7",
    text: "Place a WhatsApp order at any hour.",
  },
  {
    icon: Store,
    title: "Pickup Mon–Sun 10am–7pm",
    text: "Collect from the Jos Road store.",
  },
  {
    icon: Globe,
    title: "Worldwide Delivery",
    text: "Dispatch Monday to Saturday, 10am to 7pm.",
  },
];

export function TrustBar() {
  return (
    <section className="border-y border-line bg-surface" aria-label="Store promises">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="flex gap-3">
            <item.icon className="mt-1 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
            <div>
              <h2 className="font-sans text-base font-medium text-ink">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{item.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
