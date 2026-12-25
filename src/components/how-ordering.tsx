export function HowOrdering() {
  return (
    <section className="border-y border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-3xl text-ink sm:text-4xl">How ordering works</h2>
        <p className="measure mt-3 text-muted">
          Build the bag on this page, then confirm the order on WhatsApp. The
          team replies with payment details and delivery timing.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          <div>
            <h3 className="text-2xl text-ink">Select packs and build your bag</h3>
            <p className="mt-3 text-muted">
              Choose flavour, size, and heat where it applies. Add each pack to
              the cart from the shop or wholesale list.
            </p>
          </div>
          <div>
            <h3 className="text-2xl text-ink">
              Pick store pickup or delivery
            </h3>
            <p className="mt-3 text-muted">
              Collect in Kaduna and pay at pickup or by transfer. For delivery,
              enter the address so the team can quote the fee.
            </p>
          </div>
          <div>
            <h3 className="text-2xl text-ink">Confirm on WhatsApp</h3>
            <p className="mt-3 text-muted">
              Send the order summary to {`+234 701 619 7738`}. You receive
              account details and the next step for pickup or dispatch.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
