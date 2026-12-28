const facts = [
  { title: "Halal-certified", detail: "On every labelled pack" },
  { title: "Order at any hour", detail: "We confirm on WhatsApp" },
  { title: "Pickup every day", detail: "10am to 7pm, Ahmadu Bello Way, Kaduna" },
  { title: "Delivered worldwide", detail: "Sent out Monday to Saturday" },
];

/** What people check before ordering, straight under the flavour stage. */
export function TrustBar() {
  return (
    <div className="bg-roast text-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-5 px-4 pt-6 pb-10 sm:px-6 lg:flex lg:justify-between">
        {facts.map((fact) => (
          <li key={fact.title}>
            <p className="font-display text-2xl text-field">{fact.title}</p>
            <p className="text-lg">{fact.detail}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
